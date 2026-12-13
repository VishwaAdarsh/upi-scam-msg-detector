import { ChildProcessByStdio, spawn } from "node:child_process";
import path from "node:path";
import type { Readable, Writable } from "node:stream";
import { MlClassificationResult } from "../types";

const ML_PREDICT_SCRIPT = path.resolve(
  process.cwd(),
  "..",
  "ml",
  "src",
  "predict.py"
);

const ML_FIRST_CALL_TIMEOUT_MS = 10000;
const ML_WARM_TIMEOUT_MS = 2500;

interface PendingRequest {
  resolve: (result: MlClassificationResult | null) => void;
  timer: ReturnType<typeof setTimeout>;
}

let workerProcess: ChildProcessByStdio<Writable, Readable, null> | null = null;
let workerBuffer = "";
let requestQueue: PendingRequest[] = [];
let hasWarmedOnce = false;

function resetWorker() {
  if (workerProcess) {
    try {
      workerProcess.kill();
    } catch {
      // ignore
    }
    workerProcess = null;
  }
  workerBuffer = "";
  const pending = requestQueue;
  requestQueue = [];
  for (const item of pending) {
    clearTimeout(item.timer);
    item.resolve(null);
  }
}

function ensureWorker(): ChildProcessByStdio<Writable, Readable, null> | null {
  if (workerProcess && !workerProcess.killed) {
    return workerProcess;
  }

  const pythonCmd = process.env.PYTHON_EXECUTABLE || "python";
  try {
    const child = spawn(pythonCmd, [ML_PREDICT_SCRIPT, "--worker"], {
      stdio: ["pipe", "pipe", "ignore"],
      windowsHide: true,
    });

    child.stdout.on("data", (chunk: Buffer) => {
      workerBuffer += chunk.toString("utf-8");
      let newlineIdx = workerBuffer.indexOf("\n");
      while (newlineIdx !== -1) {
        const line = workerBuffer.slice(0, newlineIdx).trim();
        workerBuffer = workerBuffer.slice(newlineIdx + 1);
        newlineIdx = workerBuffer.indexOf("\n");

        const next = requestQueue.shift();
        if (!next) continue;
        clearTimeout(next.timer);
        hasWarmedOnce = true;

        try {
          const parsed = JSON.parse(line) as Record<string, unknown>;
          const label = parsed.label;
          const score = parsed.scam_score;
          if (
            (label === "scam" || label === "legitimate" || label === "uncertain") &&
            (typeof score === "number" || score === null)
          ) {
            next.resolve({
              label,
              scam_score: typeof score === "number" ? score : null,
            });
          } else {
            next.resolve(null);
          }
        } catch {
          next.resolve(null);
        }
      }
    });

    child.on("error", () => resetWorker());
    child.on("exit", () => resetWorker());

    workerProcess = child;
    return child;
  } catch {
    return null;
  }
}

/**
 * Invokes the local Phase 4 TF-IDF + Logistic Regression baseline via a warm
 * persistent NDJSON Python worker (~15ms after initial load).
 */
export function classifyWithLocalMl(
  message: string
): Promise<MlClassificationResult | null> {
  if (process.env.ENABLE_LOCAL_ML === "false") {
    return Promise.resolve(null);
  }

  const worker = ensureWorker();
  if (!worker) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    const timeoutMs = hasWarmedOnce
      ? ML_WARM_TIMEOUT_MS
      : ML_FIRST_CALL_TIMEOUT_MS;

    const entry: PendingRequest = {
      resolve,
      timer: setTimeout(() => {
        const idx = requestQueue.indexOf(entry);
        if (idx !== -1) {
          requestQueue.splice(idx, 1);
        }
        resolve(null);
      }, timeoutMs),
    };

    requestQueue.push(entry);
    try {
      worker.stdin.write(JSON.stringify({ message }) + "\n");
    } catch {
      const idx = requestQueue.indexOf(entry);
      if (idx !== -1) {
        requestQueue.splice(idx, 1);
      }
      clearTimeout(entry.timer);
      resetWorker();
      resolve(null);
    }
  });
}
