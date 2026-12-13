import sys
from pathlib import Path

ML_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ML_DIR / "src"))

from predict import load_model, predict_message  # noqa: E402


def test_model_loads_and_metadata_valid() -> None:
    pipeline, metadata = load_model()
    assert pipeline is not None
    assert metadata["model_type"] == "TF-IDF + LogisticRegression"
    assert "selected_threshold" in metadata
    assert metadata["label_mapping"] == {"legitimate": 0, "scam": 1}


def test_reproducible_predictions_and_schema() -> None:
    pipeline, metadata = load_model()
    msg = "Your UPI account will be blocked. Update KYC at http://bit.ly/kyc"
    res1 = predict_message(msg, pipeline, metadata)
    res2 = predict_message(msg, pipeline, metadata)
    assert res1 == res2
    assert res1["label"] in {"scam", "legitimate"}
    assert 0.0 <= res1["scam_score"] <= 1.0


def test_invalid_and_unusual_inputs() -> None:
    pipeline, metadata = load_model()
    empty_res = predict_message("   ", pipeline, metadata)
    assert empty_res["label"] == "uncertain"

    unusual_res = predict_message("😀🔥🚀", pipeline, metadata)
    assert unusual_res["label"] in {"scam", "legitimate", "uncertain"}
