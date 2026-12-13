"""
Standalone prediction module for UPI Scam Shield Phase 4/5/7.
Supports:
  - `--stdin`: single-shot JSON stdin prediction
  - `--worker`: persistent NDJSON stdin/stdout worker (loads model once for ~15ms inference)
  - CLI arg: quick one-off prediction
"""
import json
import sys
from pathlib import Path
from typing import Any

import joblib

SRC_DIR = Path(__file__).resolve().parent
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from text_preprocessing import preprocess_text  # noqa: E402

ML_DIR = SRC_DIR.parent
DEFAULT_MODEL_PATH = ML_DIR / "models" / "scam_classifier.joblib"
DEFAULT_META_PATH = ML_DIR / "models" / "model_metadata.json"


def load_model(
    model_path: Path = DEFAULT_MODEL_PATH,
    meta_path: Path = DEFAULT_META_PATH,
) -> tuple[Any, dict[str, Any]]:
    if not model_path.exists() or not meta_path.exists():
        raise FileNotFoundError("Model artifacts not found. Run train.py first.")
    pipeline = joblib.load(model_path)
    metadata = json.loads(meta_path.read_text(encoding="utf-8"))
    return pipeline, metadata


def predict_message(
    message: str,
    pipeline: Any | None = None,
    metadata: dict[str, Any] | None = None,
) -> dict[str, Any]:
    if not isinstance(message, str) or not message.strip():
        return {
            "label": "uncertain",
            "scam_score": None,
            "threshold": None,
            "reason": "Empty or invalid input.",
        }

    if pipeline is None or metadata is None:
        pipeline, metadata = load_model()

    threshold = float(metadata.get("selected_threshold", 0.5))
    cleaned = preprocess_text(message)
    if not cleaned:
        return {
            "label": "uncertain",
            "scam_score": None,
            "threshold": threshold,
            "reason": "Message contains no analyzable tokens after normalization.",
        }

    scam_prob = float(pipeline.predict_proba([cleaned])[0][1])
    predicted_label = "scam" if scam_prob >= threshold else "legitimate"

    return {
        "label": predicted_label,
        "scam_score": round(scam_prob, 4),
        "threshold": threshold,
        "note": "Uncalibrated baseline model score; not a guarantee of fraud or safety.",
    }


def run_worker_loop() -> None:
    """Persistent NDJSON worker loop so sklearn + joblib load only once."""
    pipeline, metadata = load_model()
    for line in sys.stdin:
        raw = line.strip()
        if not raw:
            continue
        try:
            payload = json.loads(raw)
            msg = payload.get("message", "") if isinstance(payload, dict) else ""
            res = predict_message(msg, pipeline=pipeline, metadata=metadata)
        except Exception:
            res = {"label": "uncertain", "scam_score": None, "reason": "Worker parse error"}
        sys.stdout.write(json.dumps(res, ensure_ascii=False) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--worker":
        run_worker_loop()
    elif len(sys.argv) > 1 and sys.argv[1] == "--stdin":
        raw_stdin = sys.stdin.read()
        try:
            payload = json.loads(raw_stdin)
            msg = payload.get("message", "") if isinstance(payload, dict) else ""
        except Exception:
            msg = ""
        print(json.dumps(predict_message(msg), ensure_ascii=False))
    else:
        sample = " ".join(sys.argv[1:]) if len(sys.argv) > 1 else (
            "Your UPI account will be blocked within 24 hours. Update KYC at http://bit.ly/kyc"
        )
        print(json.dumps(predict_message(sample), indent=2, ensure_ascii=False))
