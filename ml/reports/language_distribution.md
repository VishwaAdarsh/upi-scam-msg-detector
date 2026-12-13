# Language Distribution Report — UPI Scam Shield (Phase 3)

Total processed records: **23009**

| Language Code | Count | Share |
|---|---:|---:|
| `en` | 22400 | 97.4% |
| `hi` | 460 | 2.0% |
| `hinglish` | 139 | 0.6% |
| `mr` | 8 | 0.0% |
| `mixed` | 2 | 0.0% |

## Observations & Collection Gaps
- **English dominance:** Public SMS/spam corpora are predominantly English.
- **Hindi & Hinglish:** Moderate coverage from `karanverma19` (synthetic) and `bolewara` (mixed English/Hinglish).
- **Marathi (`mr`):** Zero coverage in audited Hugging Face datasets; currently represented only by controlled synthetic seed samples. Real-world, consented Marathi & Hindi collection is recommended before training production models.
