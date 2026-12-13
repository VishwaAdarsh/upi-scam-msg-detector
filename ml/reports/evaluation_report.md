# Evaluation Report — UPI Scam Shield (Phase 4 Baseline)

Evaluated on the **untouched, 100% real-world held-out test set** (`3612` messages, `0` synthetic rows, `0` group overlap with train/val) at threshold `0.45`.

## 1. Aggregate Metrics
- **Accuracy:** 0.9967
- **Scam Precision:** 0.9941
- **Scam Recall:** 0.9941
- **Scam F1-Score:** 0.9941

## 2. Confusion Matrix
- **True Positives (TP — Scam caught):** 1017
- **True Negatives (TN — Legitimate cleared):** 2583
- **False Positives (FP — Legitimate flagged as scam):** 6
- **False Negatives (FN — Scam missed):** 6

Visualizations: `ml/reports/confusion_matrix.png`, `ml/reports/precision_recall_curve.png`

## 3. Classification Report
```text
precision    recall  f1-score   support

  legitimate     0.9977    0.9977    0.9977      2589
        scam     0.9941    0.9941    0.9941      1023

    accuracy                         0.9967      3612
   macro avg     0.9959    0.9959    0.9959      3612
weighted avg     0.9967    0.9967    0.9967      3612
```

## 4. Error Analysis Summary
- Total test errors written to `ml/data/review/model_error_review.jsonl`: **12**
- False Negatives (scam predicted as legitimate): **6**
- False Positives (legitimate predicted as scam): **6**
