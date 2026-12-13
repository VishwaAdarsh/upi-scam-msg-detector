"""
Training & validation-only hyperparameter/threshold tuning for UPI Scam Shield (Phase 4).
Keeps the held-out real-world test set completely untouched during model selection.
"""
import json
import sys
import warnings
from collections import Counter
from pathlib import Path
from typing import Any

from sklearn.exceptions import ConvergenceWarning
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, precision_score, recall_score
from sklearn.pipeline import Pipeline

SRC_DIR = Path(__file__).resolve().parent
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from dataset_loader import (  # noqa: E402
    LABEL_TO_INT,
    create_leak_free_splits,
    load_processed_dataset,
)
from feature_extraction import build_vectorizer  # noqa: E402
from save_model import save_model_artifacts  # noqa: E402
from text_preprocessing import preprocess_batch  # noqa: E402

ML_DIR = SRC_DIR.parent
REPORTS_DIR = ML_DIR / "reports"
RANDOM_SEED = 42


def split_summary(rows: list[dict[str, Any]]) -> dict[str, Any]:
    return {
        "count": len(rows),
        "unique_groups": len({r.get("split_group_id", r["message_id"]) for r in rows}),
        "labels": dict(Counter(r["label"] for r in rows)),
        "languages": dict(Counter(r["language"] for r in rows)),
        "synthetic": sum(1 for r in rows if r.get("is_synthetic", False)),
        "real": sum(1 for r in rows if not r.get("is_synthetic", False)),
    }


def train_and_select() -> dict[str, Any]:
    rows, dataset_hash = load_processed_dataset()
    splits = create_leak_free_splits(rows, dataset_hash, random_state=RANDOM_SEED)

    X_train = preprocess_batch([r["message"] for r in splits.train])
    y_train = [LABEL_TO_INT[r["label"]] for r in splits.train]

    X_val = preprocess_batch([r["message"] for r in splits.val])
    y_val = [LABEL_TO_INT[r["label"]] for r in splits.val]

    # Hyperparameter & feature representation search on TRAIN -> VAL only
    experiments: list[dict[str, Any]] = []
    best_score = -1.0
    best_pipeline: Pipeline | None = None
    best_cfg: dict[str, Any] = {}
    convergence_warnings_count = 0

    for feat_mode in ("word", "char", "combined"):
        for class_weight in (None, "balanced"):
            for c_val in (0.5, 1.0, 2.0, 5.0):
                pipe = Pipeline(
                    [
                        ("tfidf", build_vectorizer(feat_mode)),
                        (
                            "clf",
                            LogisticRegression(
                                C=c_val,
                                class_weight=class_weight,
                                solver="lbfgs",
                                max_iter=1000,
                                random_state=RANDOM_SEED,
                            ),
                        ),
                    ]
                )
                with warnings.catch_warnings(record=True) as caught:
                    warnings.simplefilter("always", ConvergenceWarning)
                    pipe.fit(X_train, y_train)
                    conv_warns = sum(
                        1 for w in caught if issubclass(w.category, ConvergenceWarning)
                    )
                    convergence_warnings_count += conv_warns

                val_preds = pipe.predict(X_val)
                val_f1 = float(f1_score(y_val, val_preds, zero_division=0))
                val_prec = float(precision_score(y_val, val_preds, zero_division=0))
                val_rec = float(recall_score(y_val, val_preds, zero_division=0))

                exp = {
                    "feature_mode": feat_mode,
                    "class_weight": str(class_weight),
                    "C": c_val,
                    "val_f1": round(val_f1, 4),
                    "val_precision": round(val_prec, 4),
                    "val_recall": round(val_rec, 4),
                    "convergence_warnings": conv_warns,
                }
                experiments.append(exp)

                if val_f1 > best_score:
                    best_score = val_f1
                    best_pipeline = pipe
                    best_cfg = exp

    assert best_pipeline is not None

    # Threshold analysis on VALIDATION set only
    val_probs = best_pipeline.predict_proba(X_val)[:, 1]
    threshold_results: list[dict[str, Any]] = []
    best_thresh = 0.50
    best_thresh_f1 = -1.0

    for thresh in (0.30, 0.35, 0.40, 0.45, 0.50, 0.55, 0.60):
        preds = [1 if p >= thresh else 0 for p in val_probs]
        tp = sum(1 for y, pr in zip(y_val, preds) if y == 1 and pr == 1)
        fp = sum(1 for y, pr in zip(y_val, preds) if y == 0 and pr == 1)
        fn = sum(1 for y, pr in zip(y_val, preds) if y == 1 and pr == 0)
        tn = sum(1 for y, pr in zip(y_val, preds) if y == 0 and pr == 0)

        rec = tp / max(1, tp + fn)
        prec = tp / max(1, tp + fp)
        fpr = fp / max(1, fp + tn)
        fnr = fn / max(1, fn + tp)
        f1 = (2 * prec * rec) / max(1e-9, prec + rec)

        row = {
            "threshold": thresh,
            "scam_recall": round(rec, 4),
            "scam_precision": round(prec, 4),
            "f1": round(f1, 4),
            "fpr": round(fpr, 4),
            "fnr": round(fnr, 4),
        }
        threshold_results.append(row)

        if f1 > best_thresh_f1:
            best_thresh_f1 = f1
            best_thresh = thresh

    splits_info = {
        "train": split_summary(splits.train),
        "val": split_summary(splits.val),
        "test": split_summary(splits.test),
    }

    metadata = {
        "model_type": "TF-IDF + LogisticRegression",
        "dataset_path": "ml/data/processed/upi_scam_dataset.jsonl",
        "dataset_sha256_prefix": dataset_hash,
        "random_seed": RANDOM_SEED,
        "selected_config": best_cfg,
        "selected_threshold": best_thresh,
        "total_convergence_warnings": convergence_warnings_count,
        "splits": splits_info,
        "validation_threshold_sweep": threshold_results,
    }

    save_model_artifacts(best_pipeline, metadata)

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    _write_training_report(splits_info, experiments, best_cfg, threshold_results, best_thresh)
    return metadata


def _write_training_report(
    splits_info: dict[str, Any],
    experiments: list[dict[str, Any]],
    best_cfg: dict[str, Any],
    threshold_results: list[dict[str, Any]],
    best_thresh: float,
) -> None:
    top_exps = sorted(experiments, key=lambda x: x["val_f1"], reverse=True)[:8]
    exp_rows = "\n".join(
        f"| `{e['feature_mode']}` | `{e['class_weight']}` | {e['C']} | {e['val_f1']} | {e['val_precision']} | {e['val_recall']} | {e['convergence_warnings']} |"
        for e in top_exps
    )
    thresh_rows = "\n".join(
        f"| {t['threshold']:.2f} | {t['scam_recall']} | {t['scam_precision']} | {t['f1']} | {t['fpr']} | {t['fnr']} |"
        for t in threshold_results
    )

    report = f"""# Training Report — UPI Scam Shield (Phase 4 Baseline)

## 1. Leak-Free Split Summary
- **Method:** `GroupShuffleSplit` on `split_group_id` (exact + near-duplicates grouped). Synthetic rows (`88`) are placed **only** in `train`; `val` and `test` are 100% real-world.
- **Train:** {splits_info['train']['count']} rows ({splits_info['train']['unique_groups']} unique groups) | Labels: {splits_info['train']['labels']} | Real: {splits_info['train']['real']}, Synthetic: {splits_info['train']['synthetic']}
- **Validation:** {splits_info['val']['count']} rows ({splits_info['val']['unique_groups']} unique groups) | Labels: {splits_info['val']['labels']} | Real: {splits_info['val']['real']}, Synthetic: {splits_info['val']['synthetic']}
- **Test (untouched during training):** {splits_info['test']['count']} rows ({splits_info['test']['unique_groups']} unique groups) | Labels: {splits_info['test']['labels']} | Real: {splits_info['test']['real']}, Synthetic: {splits_info['test']['synthetic']}

## 2. Top Validation Configurations (Train → Val Only)
| Feature Mode | Class Weight | C | Val F1 | Val Precision | Val Recall | Conv. Warnings |
|---|---|---:|---:|---:|---:|---:|
{exp_rows}

**Selected Configuration:** `{best_cfg['feature_mode']}` TF-IDF, `class_weight={best_cfg['class_weight']}`, `C={best_cfg['C']}` (Val F1 = `{best_cfg['val_f1']}`).

## 3. Validation Threshold Sweep
| Threshold | Scam Recall | Scam Precision | F1 | FPR | FNR |
|---:|---:|---:|---:|---:|---:|
{thresh_rows}

**Selected Operating Threshold:** `{best_thresh:.2f}` (selected on validation set to balance high scam recall and low false-positive rate).
"""
    (REPORTS_DIR / "training_report.md").write_text(report, encoding="utf-8")


if __name__ == "__main__":
    meta = train_and_select()
    print(json.dumps({"selected_config": meta["selected_config"], "selected_threshold": meta["selected_threshold"]}, indent=2))
