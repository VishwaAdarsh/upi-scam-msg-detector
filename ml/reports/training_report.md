# Training Report — UPI Scam Shield (Phase 4 Baseline)

## 1. Leak-Free Split Summary
- **Method:** `GroupShuffleSplit` on `split_group_id` (exact + near-duplicates grouped). Synthetic rows (`88`) are placed **only** in `train`; `val` and `test` are 100% real-world.
- **Train:** 16135 rows (14331 unique groups) | Labels: {'legitimate': 12130, 'scam': 4005} | Real: 16070, Synthetic: 65
- **Validation:** 3262 rows (3061 unique groups) | Labels: {'legitimate': 2613, 'scam': 649} | Real: 3262, Synthetic: 0
- **Test (untouched during training):** 3612 rows (3060 unique groups) | Labels: {'legitimate': 2589, 'scam': 1023} | Real: 3612, Synthetic: 0

## 2. Top Validation Configurations (Train → Val Only)
| Feature Mode | Class Weight | C | Val F1 | Val Precision | Val Recall | Conv. Warnings |
|---|---|---:|---:|---:|---:|---:|
| `combined` | `balanced` | 2.0 | 0.9899 | 0.9984 | 0.9815 | 0 |
| `word` | `balanced` | 5.0 | 0.9891 | 0.9953 | 0.9831 | 0 |
| `combined` | `balanced` | 1.0 | 0.9891 | 0.9984 | 0.98 | 0 |
| `combined` | `balanced` | 5.0 | 0.9891 | 0.9969 | 0.9815 | 0 |
| `word` | `balanced` | 2.0 | 0.9884 | 0.9938 | 0.9831 | 0 |
| `char` | `balanced` | 2.0 | 0.9883 | 0.9984 | 0.9784 | 0 |
| `char` | `balanced` | 5.0 | 0.9883 | 0.9969 | 0.98 | 0 |
| `combined` | `None` | 5.0 | 0.9883 | 0.9984 | 0.9784 | 0 |

**Selected Configuration:** `combined` TF-IDF, `class_weight=balanced`, `C=2.0` (Val F1 = `0.9899`).

## 3. Validation Threshold Sweep
| Threshold | Scam Recall | Scam Precision | F1 | FPR | FNR |
|---:|---:|---:|---:|---:|---:|
| 0.30 | 0.9877 | 0.9907 | 0.9892 | 0.0023 | 0.0123 |
| 0.35 | 0.9861 | 0.9922 | 0.9892 | 0.0019 | 0.0139 |
| 0.40 | 0.9861 | 0.9953 | 0.9907 | 0.0011 | 0.0139 |
| 0.45 | 0.9846 | 0.9984 | 0.9915 | 0.0004 | 0.0154 |
| 0.50 | 0.9815 | 0.9984 | 0.9899 | 0.0004 | 0.0185 |
| 0.55 | 0.9815 | 0.9984 | 0.9899 | 0.0004 | 0.0185 |
| 0.60 | 0.9769 | 0.9984 | 0.9875 | 0.0004 | 0.0231 |

**Selected Operating Threshold:** `0.45` (selected on validation set to balance high scam recall and low false-positive rate).
