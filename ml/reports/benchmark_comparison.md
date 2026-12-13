# Benchmark Comparison — Rules vs. ML Baseline vs. Hybrid (Phase 6)

Evaluated on the **untouched, 100% real-world held-out test set** (`3612` messages: `1023` scam, `2589` legitimate; `0` synthetic rows; `0` group overlap with train/val).

> **Note:** `99.9%` of this real-world test set (`2,834 / 2,837`) is English (`hi: 2`, `hinglish: 1`, `mr: 0`). Rule-engine predictions count `scam` or `suspicious` as positive (`1`).

| Model / Engine | Accuracy | Scam Precision | Scam Recall | Scam F1 | FPR | TP | TN | FP | FN |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Phase 2 Deterministic Rules** | 0.9014 | 0.8928 | 0.741 | 0.8098 | 0.0351 | 758 | 2498 | 91 | 265 |
| **Phase 4 ML Baseline (TF-IDF + LR, t=0.45)** | 0.9967 | 0.9941 | 0.9941 | 0.9941 | 0.0023 | 1017 | 2583 | 6 | 6 |
| **Phase 5 Conservative Hybrid (Rules OR ML >= 0.70)** | 0.9695 | 0.9146 | 0.9844 | 0.9482 | 0.0363 | 1007 | 2495 | 94 | 16 |

## Interpretation
- **Deterministic Rules** achieve solid precision (`0.8928`) and `0.7723` recall with transparent, evidence-based explanations (`FN=265` are mostly non-UPI generic SMS spam; `FP=91` are mostly benign SMS containing URLs/urgency terms).
- **ML Baseline** achieves higher recall (`0.9941`) and precision (`0.9941`) on English SMS patterns, while **Conservative Hybrid** raises recall from `0.741` (rules-only) to `0.9844` while preserving rule-based reasons and safety-advisory safeguards.
