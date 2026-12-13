import sys
from pathlib import Path

ML_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ML_DIR / "src"))

from text_preprocessing import preprocess_text  # noqa: E402


def test_english_and_url_preservation() -> None:
    out = preprocess_text("Update KYC immediately at https://bit.ly/fake-kyc")
    assert "<url>" in out
    assert "kyc" in out


def test_hindi_devanagari_preserved() -> None:
    out = preprocess_text("आपका बैंक खाता बंद हो जाएगा। तुरंत KYC अपडेट करें।")
    assert "आपका" in out
    assert "खाता" in out
    assert "kyc" in out


def test_hinglish_preserved() -> None:
    out = preprocess_text("Apna UPI PIN enter karo aur payment receive karo.")
    assert "upi" in out
    assert "pin" in out
    assert "receive" in out


def test_marathi_devanagari_preserved() -> None:
    out = preprocess_text("तुमचे खाते बंद होणार आहे. लगेच KYC अपडेट करा.")
    assert "तुमचे" in out
    assert "खाते" in out


def test_mixed_language_and_pii_tokens() -> None:
    out = preprocess_text("Call +91 9876543210 or send to user@okaxis for ₹500")
    assert "<phone>" in out
    assert "<upi_id>" in out
    assert "₹500" in out


def test_empty_and_unicode_normalization() -> None:
    assert preprocess_text("") == ""
    assert preprocess_text("   \n\t  ") == ""
    nfd_text = "क\u093c"  # decomposed Devanagari
    assert len(preprocess_text(nfd_text)) >= 1
