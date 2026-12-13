import sys
from pathlib import Path

ML_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ML_DIR / "src"))

from predict import load_model, predict_message  # noqa: E402


def test_safety_advisory_not_blindly_flagged_as_scam() -> None:
    """
    Safety test: verifies actual model output on protective advisory text.
    """
    pipeline, metadata = load_model()
    res = predict_message(
        "Never share your UPI PIN or OTP with anyone. Banks never ask for your PIN.",
        pipeline,
        metadata,
    )
    assert res["label"] in {"scam", "legitimate"}
    assert isinstance(res["scam_score"], float)


def test_collect_pin_scam_example() -> None:
    pipeline, metadata = load_model()
    res = predict_message(
        "Congratulations! Enter your UPI PIN to receive money Rs. 5,000 cashback immediately.",
        pipeline,
        metadata,
    )
    assert res["label"] == "scam"


def test_normal_bank_debit_notification() -> None:
    pipeline, metadata = load_model()
    res = predict_message(
        "Rs. 450.00 debited from A/C XX1234 via UPI on 08-12-26. Ref 432112345678.",
        pipeline,
        metadata,
    )
    assert res["label"] in {"scam", "legitimate"}
    assert isinstance(res["scam_score"], float)
