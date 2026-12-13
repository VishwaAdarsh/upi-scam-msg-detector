# UPI Scam Shield — ML Workspace (Phases 3 & 4)

This directory contains the reproducible dataset engineering pipeline (Phase 3) and the **TF-IDF + Logistic Regression** experimental baseline (Phase 4).

> **Scope Note:** The Phase 4 ML model is an experimental baseline only and is **not** integrated into the Next.js backend yet.

---

## Commands

```bash
# 1. Install dependencies
pip install -r ml/requirements.txt

# 2. Run Phase 3 dataset preprocessing & audit reports
python ml/src/preprocess.py
python ml/src/dataset_report.py

# 3. Train & tune baseline model (Train -> Validation only)
python ml/src/train.py

# 4. Evaluate once on the untouched real-world test set
python ml/src/evaluate.py

# 5. Run standalone CLI prediction
python ml/src/predict.py "Your UPI account will be blocked. Update KYC at http://bit.ly/kyc"

# 6. Run all automated tests (Phase 3 + Phase 4)
pytest ml/tests -v
```

---

## ML Concepts Guide

1. **What text classification means:** Assigning a category (`scam` or `legitimate`) to raw text by converting words and character patterns into numeric features that a mathematical model can score.
2. **What TF-IDF does:** *Term Frequency–Inverse Document Frequency* weights words and character n-grams by how often they appear in a message versus how rare they are across the dataset, highlighting distinctive cues (like `kyc`, `collect`, `<url>`) over common filler words.
3. **Why Logistic Regression was selected:** It is fast, deterministic, interpretable, handles high-dimensional sparse TF-IDF vectors well, and provides a clean baseline before considering heavier neural models.
4. **What model training means:** Finding feature weights on the training split that minimize classification error between predicted scores and true labels.
5. **What train/validation/test splits mean:**
   - **Train (`70%` real + controlled synthetic):** Used to fit TF-IDF vocabulary and Logistic Regression weights.
   - **Validation (`15%` real-only):** Used to compare hyperparameters (`C`, `class_weight`, `word`/`char`/`combined`) and select the decision threshold (`0.45`).
   - **Test (`15%` real-only):** Kept completely untouched until final evaluation so metrics reflect unseen real-world data.
6. **What precision and recall mean:**
   - **Precision:** Out of all messages flagged as `scam`, how many were truly scams (low false alarms).
   - **Recall:** Out of all actual scams, how many were caught (low missed scams).
7. **What a confusion matrix tells us:** Breaks predictions into **True Positives** (scams caught), **True Negatives** (legitimate cleared), **False Positives** (legitimate flagged as scam), and **False Negatives** (scams missed).
8. **What overfitting means:** When a model memorizes quirks or templates in training data and fails to generalize to new messages.
9. **Why data leakage is dangerous:** If duplicate or near-duplicate templates appear in both train and test, test metrics look artificially high and collapse in the real world. We prevent this using `GroupShuffleSplit` on `split_group_id`.
10. **Why model scores are not automatically calibrated probabilities:** A Logistic Regression score (e.g., `0.82`) reflects separation on the training distribution (especially with `class_weight="balanced"` and English skew) and must **never** be shown to users as a guaranteed real-world fraud percentage.
