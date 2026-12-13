# Dataset Audit Report — UPI Scam Shield (Phase 3)

## 1. Pipeline Row Counts (Observed)
- **Raw rows ingested:** 24794
- **Empty/non-string rows removed:** 0
- **Exact duplicates removed:** 1765
- **Near-duplicate links grouped (`split_group_id`):** 131530
- **Flagged for manual review (`uncertain_for_review.jsonl`):** 20
- **Clean processed rows (`upi_scam_dataset.jsonl`):** 23009
- **Non-synthetic evaluation candidates (`real_eval_candidates.jsonl`):** 22944
- **Schema validation errors:** 0

## 2. Source Breakdown (Processed)
| Source | Count |
|---|---:|
| `cloveai_india_spam_sms` | 18573 |
| `bolewara_hinglish_scam` | 3539 |
| `sidzzz07_scamshield` | 832 |
| `karanverma19_multilingual` | 49 |
| `controlled_synthetic_seed` | 16 |

## 3. Scam vs Legitimate Distribution
| Label | Count |
|---|---:|
| `legitimate` | 17332 |
| `scam` | 5677 |

## 4. Synthetic vs Real-World Distribution
| Origin | Count |
|---|---:|
| real | 22944 |
| synthetic | 65 |

## 5. Scam-Category Distribution
| Category | Count |
|---|---:|
| `NONE` | 17332 |
| `OTHER` | 3654 |
| `PRIZE_CASHBACK` | 876 |
| `FAKE_KYC` | 428 |
| `BILL_THREAT` | 427 |
| `COLLECT_REQUEST` | 283 |
| `FAKE_CUSTOMER_SUPPORT` | 6 |
| `FAKE_JOB_TASK` | 3 |

## 6. Key Limitations
- Public Hugging Face datasets are heavily English-skewed; Marathi has zero representation in the audited public repositories and currently relies on the controlled synthetic seed.
- `CloveAI/india-scam-spam-dataset` returned HTTP 401 Unauthorized and was excluded.
- `harshlimkar/Indian_Cyber_Scam_PhoneCall_Hinglish_Dataset` contains phone call transcripts rather than SMS/WhatsApp messages and was excluded from the message-only processed set.
- Regex-based PII masking is a safeguard, not a guarantee.
