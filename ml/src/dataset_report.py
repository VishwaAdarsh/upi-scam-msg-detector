"""
Generates markdown audit and language-distribution reports from actual
observed pipeline outputs (never fabricated numbers).
"""
import json
from collections import Counter
from pathlib import Path

ML_DIR = Path(__file__).resolve().parent.parent
PROCESSED_FILE = ML_DIR / "data" / "processed" / "upi_scam_dataset.jsonl"
REVIEW_FILE = ML_DIR / "data" / "review" / "uncertain_for_review.jsonl"
EVAL_FILE = ML_DIR / "data" / "evaluation" / "real_eval_candidates.jsonl"
STATS_FILE = ML_DIR / "reports" / "pipeline_stats.json"
REPORTS_DIR = ML_DIR / "reports"


def load_jsonl(path: Path) -> list[dict]:
    if not path.exists():
        return []
    with path.open("r", encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]


def generate_reports() -> None:
    stats = json.loads(STATS_FILE.read_text(encoding="utf-8"))
    processed = load_jsonl(PROCESSED_FILE)
    review = load_jsonl(REVIEW_FILE)
    eval_rows = load_jsonl(EVAL_FILE)

    lang_counts = Counter(r["language"] for r in processed)
    label_counts = Counter(r["label"] for r in processed)
    cat_counts = Counter(r["scam_type"] for r in processed)
    source_counts = Counter(r["source"] for r in processed)
    synth_counts = Counter("synthetic" if r["is_synthetic"] else "real" for r in processed)

    audit_md = f"""# Dataset Audit Report — UPI Scam Shield (Phase 3)

## 1. Pipeline Row Counts (Observed)
- **Raw rows ingested:** {stats['ingest']['raw_total']}
- **Empty/non-string rows removed:** {stats['ingest']['empty_removed']}
- **Exact duplicates removed:** {stats['deduplication']['exact_duplicates_removed']}
- **Near-duplicate links grouped (`split_group_id`):** {stats['deduplication']['near_duplicate_links']}
- **Flagged for manual review (`uncertain_for_review.jsonl`):** {len(review)}
- **Clean processed rows (`upi_scam_dataset.jsonl`):** {len(processed)}
- **Non-synthetic evaluation candidates (`real_eval_candidates.jsonl`):** {len(eval_rows)}
- **Schema validation errors:** {stats['schema_errors_count']}

## 2. Source Breakdown (Processed)
| Source | Count |
|---|---:|
""" + "\n".join(f"| `{k}` | {v} |" for k, v in source_counts.most_common()) + f"""

## 3. Scam vs Legitimate Distribution
| Label | Count |
|---|---:|
""" + "\n".join(f"| `{k}` | {v} |" for k, v in label_counts.most_common()) + f"""

## 4. Synthetic vs Real-World Distribution
| Origin | Count |
|---|---:|
""" + "\n".join(f"| {k} | {v} |" for k, v in synth_counts.most_common()) + f"""

## 5. Scam-Category Distribution
| Category | Count |
|---|---:|
""" + "\n".join(f"| `{k}` | {v} |" for k, v in cat_counts.most_common()) + """

## 6. Key Limitations
- Public Hugging Face datasets are heavily English-skewed; Marathi has zero representation in the audited public repositories and currently relies on the controlled synthetic seed.
- `CloveAI/india-scam-spam-dataset` returned HTTP 401 Unauthorized and was excluded.
- `harshlimkar/Indian_Cyber_Scam_PhoneCall_Hinglish_Dataset` contains phone call transcripts rather than SMS/WhatsApp messages and was excluded from the message-only processed set.
- Regex-based PII masking is a safeguard, not a guarantee.
"""
    (REPORTS_DIR / "dataset_audit.md").write_text(audit_md, encoding="utf-8")

    total = max(1, len(processed))
    lang_md = f"""# Language Distribution Report — UPI Scam Shield (Phase 3)

Total processed records: **{len(processed)}**

| Language Code | Count | Share |
|---|---:|---:|
""" + "\n".join(
        f"| `{k}` | {v} | {(v / total) * 100:.1f}% |" for k, v in lang_counts.most_common()
    ) + """

## Observations & Collection Gaps
- **English dominance:** Public SMS/spam corpora are predominantly English.
- **Hindi & Hinglish:** Moderate coverage from `karanverma19` (synthetic) and `bolewara` (mixed English/Hinglish).
- **Marathi (`mr`):** Zero coverage in audited Hugging Face datasets; currently represented only by controlled synthetic seed samples. Real-world, consented Marathi & Hindi collection is recommended before training production models.
"""
    (REPORTS_DIR / "language_distribution.md").write_text(lang_md, encoding="utf-8")
    print("Generated dataset_audit.md and language_distribution.md")


if __name__ == "__main__":
    generate_reports()
