"""
Serialization utilities for saving the trained Scikit-learn pipeline and metadata.
"""
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import joblib
import sklearn

ML_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = ML_DIR / "models"


def save_model_artifacts(
    pipeline: Any,
    metadata: dict[str, Any],
    models_dir: Path = MODELS_DIR,
) -> tuple[Path, Path]:
    models_dir.mkdir(parents=True, exist_ok=True)
    model_path = models_dir / "scam_classifier.joblib"
    meta_path = models_dir / "model_metadata.json"

    enriched_metadata = {
        **metadata,
        "saved_at_utc": datetime.now(timezone.utc).isoformat(),
        "python_version": sys.version.split()[0],
        "sklearn_version": sklearn.__version__,
        "label_mapping": {"legitimate": 0, "scam": 1},
        "score_disclaimer": (
            "Model score is an uncalibrated Logistic Regression decision probability "
            "estimate, not a guaranteed real-world probability."
        ),
    }

    joblib.dump(pipeline, model_path)
    meta_path.write_text(
        json.dumps(enriched_metadata, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    return model_path, meta_path
