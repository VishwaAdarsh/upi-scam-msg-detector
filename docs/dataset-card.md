# Dataset Card — UPI Scam Shield

## 1. Overview
The processed dataset (`ml/data/processed/upi_scam_dataset.jsonl`) contains **19,231** cleaned, deduplicated, and PII-masked messages (`SHA-256` prefix: `da010468a6f7747b`) prepared for scam-vs-legitimate message classification.

## 2. Sources & Verified Licenses

| Source ID | Repository / Origin | License | Processed Rows | Origin Type |
|---|---|---|---:|---|
| `cloveai_india_spam_sms` | `CloveAI/india-spam-sms` (full 20,010-row Parquet) | `MIT` | 18,573 | Real / Crowdsourced SMS |
| `bolewara_hinglish_scam` | `bolewara/hinglish-scam-text-dataset` (300-row slice) | `CC-BY-4.0` | 300 | Real SMS / Hinglish |
| `sidzzz07_scamshield` | `sidzzz07/scamshield-dataset` (300-row slice) | `MIT` | 293 | Mixed Real & Synthetic |
| `karanverma19_multilingual` | `karanverma19/Indian_Multilingual_Scam_Message_Dataset` (full 120 rows) | `Apache-2.0` | 49 | Synthetic Templates |
| `controlled_synthetic_seed` | Project-authored seed (`ml/src/preprocess.py`) | Project MIT | 16 | Synthetic |

*Excluded sources:* `CloveAI/india-scam-spam-dataset` (`HTTP 401 Unauthorized`), `harshlimkar/Indian_Cyber_Scam_PhoneCall_Hinglish_Dataset` (phone-call transcripts rather than SMS/WhatsApp messages).

## 3. Distributions (Processed: `19,231` rows)
* **Labels:** `legitimate`: `14,126` | `scam`: `5,105`
* **Real vs. Synthetic:** `real`: `19,143` | `synthetic`: `88` (synthetic rows are excluded from `ml/data/evaluation/real_eval_candidates.jsonl` and from validation/test splits)
* **Languages:** `en`: `19,136` (`99.5%`), `hinglish`: `51` (`0.3%`), `hi`: `34` (`0.2%`), `mr`: `8` (`0.0%`), `mixed`: `2` (`0.0%`)

## 4. Anonymization & Limitations
* Phone numbers, UPI IDs, 12–19 digit account/card sequences, and OTP/PIN-like codes are masked (`[MASKED_*]`), while preserving Devanagari and Hinglish scripts.
* Regex masking is best-effort, not a guarantee of complete PII removal.
* **Severe English skew:** Hindi (`hi`), Marathi (`mr`), and Hinglish real-world coverage is too small for production multilingual generalization without further consented local-language collection.
