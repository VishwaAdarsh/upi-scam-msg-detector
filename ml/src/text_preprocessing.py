"""
Consistent text preprocessing for training and inference in UPI Scam Shield (Phase 4).
Preserves Hindi/Marathi Devanagari, Hinglish, punctuation, and scam-indicator tokens
(URLs, phone numbers, UPI IDs, PIN/OTP/KYC terms) without aggressive stopword removal.
"""
import re
import unicodedata

URL_RE = re.compile(r"(?:https?://|www\.)\S+", re.IGNORECASE)
UPI_RE = re.compile(r"\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b")
PHONE_RE = re.compile(r"(?:\+91[\s-]?|0)?[6-9]\d{9}\b")
ACCOUNT_RE = re.compile(r"\b(?:\d[ -]?){12,19}\b")


def preprocess_text(text: str) -> str:
    """
    Normalize text safely while preserving multilingual scripts and structural scam cues.
    Consistent across training, validation, test, and standalone inference.
    """
    if not isinstance(text, str):
        return ""

    # 1. Safe Unicode normalization (NFC) + zero-width char removal
    cleaned = unicodedata.normalize("NFC", text)
    cleaned = re.sub(r"[\u200B-\u200D\uFEFF]", "", cleaned)

    # 2. Replace raw URLs/PII with semantic indicator tokens so evidence is preserved
    #    (Run PHONE_RE before ACCOUNT_RE so +91 9876543210 isn't matched as 12-digit account)
    cleaned = URL_RE.sub(" <URL> ", cleaned)
    cleaned = UPI_RE.sub(" <UPI_ID> ", cleaned)
    cleaned = PHONE_RE.sub(" <PHONE> ", cleaned)
    cleaned = ACCOUNT_RE.sub(" <ACCOUNT> ", cleaned)

    # 3. Collapse whitespace and lowercase ASCII only (Devanagari has no case)
    cleaned = re.sub(r"\s+", " ", cleaned).strip().lower()
    return cleaned


def preprocess_batch(texts: list[str]) -> list[str]:
    return [preprocess_text(t) for t in texts]
