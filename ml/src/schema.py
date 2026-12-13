"""
Unified dataset schema and validation rules for UPI Scam Shield (Phase 3).
"""
from typing import Any

APPROVED_LABELS = {"scam", "legitimate"}
APPROVED_LANGUAGES = {"en", "hi", "hinglish", "mr", "mixed", "unknown"}
APPROVED_SCAM_TYPES = {
    "COLLECT_REQUEST",
    "FAKE_KYC",
    "FAKE_CUSTOMER_SUPPORT",
    "PRIZE_CASHBACK",
    "FAKE_JOB_TASK",
    "BILL_THREAT",
    "OTHER",
    "NONE",
}

REQUIRED_COLUMNS = [
    "message_id",
    "message",
    "label",
    "language",
    "scam_type",
    "source",
    "is_synthetic",
    "is_anonymized",
    "label_verified",
]


def validate_record(record: dict[str, Any]) -> list[str]:
    """Return a list of schema validation errors for a single record (empty if valid)."""
    errors: list[str] = []
    for col in REQUIRED_COLUMNS:
        if col not in record:
            errors.append(f"Missing required column: {col}")

    if not isinstance(record.get("message_id"), str) or not record["message_id"].strip():
        errors.append("Invalid message_id")

    msg = record.get("message")
    if not isinstance(msg, str) or not msg.strip():
        errors.append("Empty or non-string message")

    if record.get("label") not in APPROVED_LABELS:
        errors.append(f"Invalid label: {record.get('label')}")

    if record.get("language") not in APPROVED_LANGUAGES:
        errors.append(f"Invalid language: {record.get('language')}")

    if record.get("scam_type") not in APPROVED_SCAM_TYPES:
        errors.append(f"Invalid scam_type: {record.get('scam_type')}")

    if not isinstance(record.get("source"), str) or not record["source"].strip():
        errors.append("Invalid source")

    for bool_col in ("is_synthetic", "is_anonymized", "label_verified"):
        if not isinstance(record.get(bool_col), bool):
            errors.append(f"Column {bool_col} must be boolean")

    return errors
