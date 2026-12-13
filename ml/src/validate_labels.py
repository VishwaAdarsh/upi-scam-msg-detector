"""
Label & consistency validation workflow for UPI Scam Shield.
Routes ambiguous, contradictory, or unverified examples to a separate review queue.
"""
import re
from typing import Any

ADVISORY_PATTERN = re.compile(
    r"(?:\b(?:never|do not|don't)\s+(?:share|enter|disclose|give)\b.{0,30}\b(?:upi pin|pin|otp|cvv|password)\b|"
    r"साझा\s*न\s*करें|शेअर\s*करू\s*नका)",
    re.IGNORECASE,
)


def validate_and_partition(
    records: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, int]]:
    """
    Checks consistency of labels, categories, and safety advisories.
    Returns (verified_or_clean_records, review_records, stats).
    """
    clean: list[dict[str, Any]] = []
    review: list[dict[str, Any]] = []

    advisory_mismatch = 0
    short_ambiguous = 0
    unverified_flagged = 0

    for rec in records:
        msg = rec["message"]
        reasons: list[str] = []

        # 1. Check safety advisories mislabeled as scam
        if rec["label"] == "scam" and ADVISORY_PATTERN.search(msg):
            reasons.append("Safety advisory potentially mislabeled as scam")
            advisory_mismatch += 1

        # 2. Check very short / low-context messages (< 3 words)
        if len(msg.split()) < 3:
            reasons.append("Too short / insufficient context (< 3 words)")
            short_ambiguous += 1

        # 3. Check label vs scam_type consistency
        if rec["label"] == "legitimate" and rec["scam_type"] != "NONE":
            reasons.append("Legitimate label paired with non-NONE scam_type")

        # 4. Unknown language flagged for review
        if rec["language"] == "unknown":
            reasons.append("Unknown language code requires manual check")

        if reasons:
            rec["label_verified"] = False
            rec["review_reasons"] = reasons
            review.append(rec)
            unverified_flagged += 1
        else:
            clean.append(rec)

    stats = {
        "total_checked": len(records),
        "clean_count": len(clean),
        "review_count": len(review),
        "advisory_mismatch": advisory_mismatch,
        "short_ambiguous": short_ambiguous,
    }
    return clean, review, stats
