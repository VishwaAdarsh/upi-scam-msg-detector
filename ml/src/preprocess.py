"""
Reproducible data ingestion, cleaning, anonymization, and partitioning pipeline
for UPI Scam Shield (Phase 3 — Multilingual Dataset Engineering).
"""
import csv
import hashlib
import io
import json
import re
import unicodedata
import urllib.request
from pathlib import Path
from typing import Any

from deduplicate import deduplicate_records
from schema import validate_record
from validate_labels import validate_and_partition

ML_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = ML_DIR / "data" / "raw"
PROCESSED_DIR = ML_DIR / "data" / "processed"
REVIEW_DIR = ML_DIR / "data" / "review"
EVAL_DIR = ML_DIR / "data" / "evaluation"
REPORTS_DIR = ML_DIR / "reports"

DEVANAGARI_RE = re.compile(r"[\u0900-\u097F]")
LATIN_RE = re.compile(r"[A-Za-z]")
URL_RE = re.compile(r"(?:https?://|www\.)\S+", re.IGNORECASE)
PHONE_RE = re.compile(r"(?:\+91[\s-]?|0)?[6-9]\d{9}\b")
UPI_RE = re.compile(r"\b[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}\b")
ACCOUNT_RE = re.compile(r"\b(?:\d[ -]?){12,19}\b")
OTP_RE = re.compile(
    r"(\b(?:otp|pin|mpin|cvv|code|password)\b[^0-9\n]{0,20})(\d{4,8})\b",
    re.IGNORECASE,
)

MARATHI_MARKERS = ("आहे", "तुमचे", "करा", "होईल", "होणार", "लगेच", "वीज", "खाते", "मिळवा")
HINDI_MARKERS = ("है", "आपका", "करें", "जाएगा", "तुरंत", "बिजली", "खाता", "बंद", "नहीं")
HINGLISH_MARKERS = (
    "aapka", "apna", "karo", "turant", "abhi", "khata", "band", "paisa", "paise", "bhejo", "milega"
)


def normalize_text(text: str) -> str:
    """Safely normalize Unicode (NFC) and collapse excess whitespace without altering scripts."""
    cleaned = unicodedata.normalize("NFC", text)
    cleaned = re.sub(r"[\u200B-\u200D\uFEFF]", "", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def detect_language_code(text: str, hint: str | None = None) -> str:
    if hint:
        h = hint.strip().lower()
        if h in ("en", "english"):
            if DEVANAGARI_RE.search(text):
                return "mixed"
            return "en"
        if h in ("hi", "hindi"):
            if LATIN_RE.search(text) and not DEVANAGARI_RE.search(text):
                return "hinglish"
            return "hi"
        if h in ("mr", "marathi"):
            return "mr"
        if h == "hinglish":
            return "hinglish"

    has_dev = bool(DEVANAGARI_RE.search(text))
    has_lat = bool(LATIN_RE.search(text))
    if has_dev and has_lat:
        mr_hits = sum(1 for m in MARATHI_MARKERS if m in text)
        hi_hits = sum(1 for m in HINDI_MARKERS if m in text)
        if mr_hits > hi_hits and mr_hits > 0:
            return "mr"
        if hi_hits > 0:
            return "hi"
        return "mixed"
    if has_dev:
        mr_hits = sum(1 for m in MARATHI_MARKERS if m in text)
        hi_hits = sum(1 for m in HINDI_MARKERS if m in text)
        return "mr" if mr_hits > hi_hits else "hi"
    if has_lat:
        lower = text.lower()
        hinglish_hits = sum(
            1 for m in HINGLISH_MARKERS if re.search(rf"\b{m}\b", lower)
        )
        return "hinglish" if hinglish_hits >= 2 else "en"
    return "unknown"


def mask_and_extract_indicators(text: str) -> tuple[str, dict[str, bool]]:
    """Preserve structural indicator flags while masking sensitive PII tokens."""
    indicators = {
        "has_url": bool(URL_RE.search(text)),
        "has_phone": bool(PHONE_RE.search(text)),
        "has_upi_id": bool(UPI_RE.search(text)),
    }
    masked = UPI_RE.sub("[MASKED_UPI_ID]", text)
    masked = ACCOUNT_RE.sub("[MASKED_ACCOUNT]", masked)
    masked = PHONE_RE.sub("[MASKED_PHONE]", masked)
    masked = OTP_RE.sub(r"\1[MASKED_CODE]", masked)
    return masked, indicators


def infer_scam_category(text: str, label: str, hint: str | None = None) -> str:
    if label == "legitimate":
        return "NONE"
    lower = text.lower()
    if hint:
        h = hint.upper()
        if "KYC" in h:
            return "FAKE_KYC"
        if "COLLECT" in h:
            return "COLLECT_REQUEST"
        if "SUPPORT" in h or "IMPERSONAT" in h:
            return "FAKE_CUSTOMER_SUPPORT"
        if "PRIZE" in h or "LOTTERY" in h or "CASHBACK" in h:
            return "PRIZE_CASHBACK"
        if "JOB" in h or "TASK" in h:
            return "FAKE_JOB_TASK"
        if "BILL" in h or "ELECTRIC" in h or "FASTAG" in h:
            return "BILL_THREAT"

    if any(k in lower for k in ("collect request", "upi pin", "approve", "receive money")):
        return "COLLECT_REQUEST"
    if any(k in lower for k in ("kyc", "account block", "suspended", "खाता बंद", "खाते बंद")):
        return "FAKE_KYC"
    if any(k in lower for k in ("customer care", "helpline", "support number")):
        return "FAKE_CUSTOMER_SUPPORT"
    if any(k in lower for k in ("lottery", "prize", "cashback", "won", "लॉटरी", "इनाम")):
        return "PRIZE_CASHBACK"
    if any(k in lower for k in ("part-time", "work from home", "online task", "earn rs")):
        return "FAKE_JOB_TASK"
    if any(k in lower for k in ("electricity", "fastag", "challan", "बिजली", "वीज")):
        return "BILL_THREAT"
    return "OTHER"


def _fetch_json(url: str) -> dict[str, Any]:
    req = urllib.request.Request(url, headers={"User-Agent": "UPI-Scam-Shield-Prep/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def _fetch_hf_rows(dataset: str, split: str, limit: int) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    offset = 0
    while len(rows) < limit:
        batch = min(100, limit - len(rows))
        url = (
            f"https://datasets-server.huggingface.co/rows"
            f"?dataset={dataset}&config=default&split={split}&offset={offset}&length={batch}"
        )
        data = _fetch_json(url)
        fetched = [r.get("row", {}) for r in data.get("rows", [])]
        if not fetched:
            break
        rows.extend(fetched)
        offset += len(fetched)
    return rows


def fetch_raw_slices() -> dict[str, list[dict[str, Any]]]:
    """Downloads bounded raw slices into ml/data/raw/ if not already cached locally."""
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    datasets: dict[str, list[dict[str, Any]]] = {}

    # 1. karanverma19 (full 120 rows, Apache-2.0)
    k_path = RAW_DIR / "karanverma19_120.csv"
    if not k_path.exists():
        url = "https://huggingface.co/datasets/karanverma19/Indian_Multilingual_Scam_Message_Dataset/resolve/main/ultra_premium_scam_dataset.csv"
        req = urllib.request.Request(url, headers={"User-Agent": "UPI-Scam-Shield-Prep/1.0"})
        k_path.write_bytes(urllib.request.urlopen(req, timeout=20).read())
    datasets["karanverma19"] = list(
        csv.DictReader(io.StringIO(k_path.read_text(encoding="utf-8-sig")))
    )

    # 2. CloveAI/india-spam-sms (full 20,010-row parquet, MIT)
    c_path = RAW_DIR / "cloveai_india_spam_full.parquet"
    if not c_path.exists():
        parquet_url = "https://huggingface.co/datasets/CloveAI/india-spam-sms/resolve/main/data/train-00000-of-00001.parquet"
        req = urllib.request.Request(parquet_url, headers={"User-Agent": "UPI-Scam-Shield-Prep/1.0"})
        c_path.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    import pandas as pd
    c_df = pd.read_parquet(c_path)
    datasets["cloveai_spam_sms"] = c_df.to_dict(orient="records")

    # 3. bolewara/hinglish-scam-text-dataset (full 3,787 rows, 472 KB, CC-BY-4.0)
    b_path = RAW_DIR / "bolewara_hinglish_full.json"
    if not b_path.exists():
        b_url = "https://huggingface.co/datasets/bolewara/hinglish-scam-text-dataset/resolve/main/data.json"
        req = urllib.request.Request(b_url, headers={"User-Agent": "UPI-Scam-Shield-Prep/1.0"})
        b_path.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    b_raw = json.loads(b_path.read_text(encoding="utf-8"))
    datasets["bolewara_hinglish"] = b_raw.get("rows", b_raw) if isinstance(b_raw, dict) else b_raw

    # 4. sidzzz07/scamshield-dataset (val.jsonl 4.3 MB, MIT: keep all Hindi/Hinglish + 300 English)
    s_path = RAW_DIR / "sidzzz07_scamshield_val.jsonl"
    if not s_path.exists():
        s_url = "https://huggingface.co/datasets/sidzzz07/scamshield-dataset/resolve/main/val.jsonl"
        req = urllib.request.Request(s_url, headers={"User-Agent": "UPI-Scam-Shield-Prep/1.0"})
        s_path.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    s_rows: list[dict[str, Any]] = []
    en_kept = 0
    with s_path.open("r", encoding="utf-8") as sf:
        for line in sf:
            if not line.strip():
                continue
            item = json.loads(line)
            lang_val = str(item.get("language", "")).lower()
            if lang_val != "english":
                s_rows.append(item)
            elif en_kept < 300:
                s_rows.append(item)
                en_kept += 1
    datasets["sidzzz07_scamshield"] = s_rows

    return datasets


def build_controlled_synthetic_seed() -> list[dict[str, Any]]:
    """
    Controlled synthetic seed covering Marathi, Hindi, Hinglish, and English
    across all 6 UPI scam categories + legitimate safety advisories/bank alerts.
    Explicitly marked is_synthetic=True and kept out of real-world evaluation.
    """
    samples = [
        ("mr", "scam", "COLLECT_REQUEST", "अभिनंदन! ₹५,००० कॅशबॅक मिळवण्यासाठी ही कलेक्ट रिक्वेस्ट मंजूर करा आणि तुमचा UPI PIN टाका."),
        ("mr", "scam", "FAKE_KYC", "तुमचे बँक खाते आज बंद होणार आहे. लगेच KYC अपडेट करण्यासाठी http://kyc-update-bank.xyz वर क्लिक करा."),
        ("mr", "scam", "FAKE_CUSTOMER_SUPPORT", "तुमचे UPI पेमेंट अयशस्वी झाले आहे. रिफंडसाठी तात्काळ आमच्या हेल्पलाइन 9876543210 वर कॉल करून OTP सांगा."),
        ("mr", "scam", "PRIZE_CASHBACK", "तुम्हाला ₹२५,००० लॉटरी लागली आहे! रक्कम मिळवण्यासाठी आधी ₹९९ प्रोसेसिंग शुल्क भरा."),
        ("mr", "scam", "FAKE_JOB_TASK", "घरबसल्या दररोज ₹३,००० कमवा. ऑनलाइन टास्क सुरू करण्यासाठी ₹१,००० जमा करा."),
        ("mr", "scam", "BILL_THREAT", "आज रात्री ९ वाजता तुमचे वीज कनेक्शन तोडले जाईल. थकीत बिल भरण्यासाठी http://bit.ly/mseb-pay उघडा."),
        ("mr", "legitimate", "NONE", "बँक सूचना: तुमचा UPI PIN, OTP किंवा पासवर्ड कधीही कोणाशीही शेअर करू नका."),
        ("mr", "legitimate", "NONE", "तुमच्या खात्यातून ₹४५०.०० UPI द्वारे यशस्वीरित्या पाठवले गेले आहेत."),
        ("hi", "scam", "COLLECT_REQUEST", "बधाई हो! ₹5,000 कैशबैक पाने के लिए इस कलेक्ट रिक्वेस्ट को अप्रूव करें और अपना UPI PIN डालें।"),
        ("hi", "scam", "BILL_THREAT", "अंतिम चेतावनी: आज रात 9 बजे आपकी बिजली काट दी जाएगी। तुरंत भुगतान करें http://bit.ly/bijli-bill"),
        ("hi", "legitimate", "NONE", "बैंक सलाह: कभी भी अपना UPI PIN, OTP या CVV किसी के साथ साझा न करें।"),
        ("hi", "legitimate", "NONE", "आपके खाते में ₹1,200.00 सफलतापूर्वक जमा किए गए हैं।"),
        ("hinglish", "scam", "COLLECT_REQUEST", "Apna UPI PIN enter karo aur Rs. 2,500 cashback receive karo turant."),
        ("hinglish", "scam", "FAKE_KYC", "Aapka bank khata 24 hours me band ho jayega, abhi KYC update karo http://bit.ly/kyc-now"),
        ("hinglish", "legitimate", "NONE", "Dhyan rakhein: kisi ko bhi apna OTP ya UPI PIN kabhi mat batayein."),
        ("en", "legitimate", "NONE", "Bank Advisory: Never share your UPI PIN, OTP, or password with anyone. Banks never ask for your PIN."),
    ]
    rows: list[dict[str, Any]] = []
    for idx, (lang, label, cat, text) in enumerate(samples, start=1):
        rows.append(
            {
                "raw_id": f"syn_{idx:03d}",
                "text": text,
                "label": label,
                "language": lang,
                "scam_type": cat,
                "source": "controlled_synthetic_seed",
                "is_synthetic": True,
                "label_verified": True,
            }
        )
    return rows


def map_to_unified_records(
    raw_datasets: dict[str, list[dict[str, Any]]],
    synthetic_rows: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], dict[str, int]]:
    unified: list[dict[str, Any]] = []
    stats = {
        "raw_total": 0,
        "empty_removed": 0,
    }

    def add_record(
        raw_text: Any,
        label_val: str,
        lang_hint: str | None,
        cat_hint: str | None,
        source: str,
        is_synthetic: bool,
        label_verified: bool,
    ) -> None:
        stats["raw_total"] += 1
        if not isinstance(raw_text, str):
            stats["empty_removed"] += 1
            return
        cleaned = normalize_text(raw_text)
        if not cleaned:
            stats["empty_removed"] += 1
            return

        masked, indicators = mask_and_extract_indicators(cleaned)
        lang = detect_language_code(cleaned, lang_hint)
        scam_type = infer_scam_category(cleaned, label_val, cat_hint)
        digest = hashlib.sha256(f"{source}:{cleaned}".encode("utf-8")).hexdigest()[:12]

        unified.append(
            {
                "message_id": f"{source}_{digest}",
                "message": masked,
                "label": label_val,
                "language": lang,
                "scam_type": scam_type,
                "source": source,
                "is_synthetic": is_synthetic,
                "is_anonymized": True,
                "label_verified": label_verified,
                "indicators": indicators,
            }
        )

    # 1. karanverma19 (synthetic multilingual)
    for r in raw_datasets["karanverma19"]:
        lbl = "scam" if str(r.get("label", "")).strip().lower() == "scam" else "legitimate"
        add_record(
            r.get("message"),
            lbl,
            r.get("language"),
            r.get("domain"),
            "karanverma19_multilingual",
            True,
            True,
        )

    # 2. CloveAI/india-spam-sms (real/crowdsourced SMS, binary 0/1)
    for r in raw_datasets["cloveai_spam_sms"]:
        lbl = "scam" if r.get("label") == 1 else "legitimate"
        add_record(
            r.get("text"),
            lbl,
            None,
            None,
            "cloveai_india_spam_sms",
            False,
            True,
        )

    # 3. bolewara/hinglish-scam-text-dataset
    for r in raw_datasets["bolewara_hinglish"]:
        inner = r.get("rows") if isinstance(r.get("rows"), dict) else r
        lbl = "scam" if inner.get("label") == 1 else "legitimate"
        add_record(
            inner.get("text"),
            lbl,
            None,
            None,
            "bolewara_hinglish_scam",
            False,
            True,
        )

    # 4. sidzzz07/scamshield-dataset
    for r in raw_datasets["sidzzz07_scamshield"]:
        lbl = "scam" if r.get("is_scam") == 1 else "legitimate"
        is_syn = str(r.get("id", "")).startswith("syn") or "synthetic" in str(
            r.get("split_group", "")
        ).lower()
        add_record(
            r.get("text"),
            lbl,
            r.get("language"),
            r.get("head2_scam_intent"),
            "sidzzz07_scamshield",
            is_syn,
            True,
        )

    # 5. Controlled synthetic multilingual seed
    for r in synthetic_rows:
        add_record(
            r["text"],
            r["label"],
            r["language"],
            r["scam_type"],
            r["source"],
            True,
            r["label_verified"],
        )

    return unified, stats


def write_jsonl(path: Path, rows: list[dict[str, Any]]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        for row in rows:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")


def run_pipeline() -> dict[str, Any]:
    raw_datasets = fetch_raw_slices()
    synthetic_seed = build_controlled_synthetic_seed()

    unified, ingest_stats = map_to_unified_records(raw_datasets, synthetic_seed)
    deduped, dedup_stats = deduplicate_records(unified)
    clean_records, review_records, val_stats = validate_and_partition(deduped)

    # Schema validation check across all clean records
    schema_errors = []
    for rec in clean_records:
        errs = validate_record(rec)
        if errs:
            schema_errors.append({"message_id": rec.get("message_id"), "errors": errs})

    # Real-world evaluation candidates: strictly non-synthetic only
    eval_candidates = [r for r in clean_records if not r["is_synthetic"]]

    write_jsonl(PROCESSED_DIR / "upi_scam_dataset.jsonl", clean_records)
    write_jsonl(REVIEW_DIR / "uncertain_for_review.jsonl", review_records)
    write_jsonl(EVAL_DIR / "real_eval_candidates.jsonl", eval_candidates)

    pipeline_stats = {
        "ingest": ingest_stats,
        "deduplication": dedup_stats,
        "validation": val_stats,
        "schema_errors_count": len(schema_errors),
        "processed_count": len(clean_records),
        "review_count": len(review_records),
        "real_eval_candidates_count": len(eval_candidates),
    }

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    (REPORTS_DIR / "pipeline_stats.json").write_text(
        json.dumps(pipeline_stats, indent=2), encoding="utf-8"
    )
    return pipeline_stats


if __name__ == "__main__":
    stats = run_pipeline()
    print(json.dumps(stats, indent=2))
