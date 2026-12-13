import {
  LlmClassificationResult,
  OutputLanguage,
  RiskLevel,
  ScamCategory,
  Verdict,
} from "./types";

const VALID_VERDICTS: ReadonlySet<Verdict> = new Set([
  "scam",
  "suspicious",
  "ok",
  "unsure",
]);

const VALID_RISKS: ReadonlySet<RiskLevel> = new Set(["high", "medium", "low"]);

const VALID_LANGUAGES: ReadonlySet<OutputLanguage> = new Set([
  "en",
  "hi",
  "mr",
]);

const VALID_SCAM_TYPES: ReadonlySet<string> = new Set([
  "COLLECT_REQUEST",
  "FAKE_KYC",
  "FAKE_CUSTOMER_SUPPORT",
  "PRIZE_CASHBACK",
  "FAKE_JOB_TASK",
  "BILL_THREAT",
  "OTHER",
  "NONE",
]);

export function normalizeOutputLanguage(raw: unknown): OutputLanguage {
  if (typeof raw === "string" && VALID_LANGUAGES.has(raw as OutputLanguage)) {
    return raw as OutputLanguage;
  }
  return "en";
}

export function validateLlmOutput(raw: unknown): LlmClassificationResult | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return null;
  }

  const obj = raw as Record<string, unknown>;
  const verdict = obj.verdict;
  const risk = obj.risk;
  const scamType = obj.scam_type;
  const redFlags = obj.red_flags;

  if (typeof verdict !== "string" || !VALID_VERDICTS.has(verdict as Verdict)) {
    return null;
  }
  if (typeof risk !== "string" || !VALID_RISKS.has(risk as RiskLevel)) {
    return null;
  }
  if (typeof scamType !== "string" || !VALID_SCAM_TYPES.has(scamType)) {
    return null;
  }
  if (!Array.isArray(redFlags)) {
    return null;
  }

  const cleanedFlags = redFlags
    .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    .map((item) => item.trim().slice(0, 180))
    .slice(0, 4);

  return {
    verdict: verdict as Verdict,
    risk: risk as RiskLevel,
    scam_type: scamType as ScamCategory | "OTHER" | "NONE",
    red_flags: cleanedFlags,
  };
}
