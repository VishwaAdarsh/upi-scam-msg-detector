"""
Final held-out real-world test evaluation & error analysis for UPI Scam Shield (Phase 4).
"""
import json
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_recall_curve,
    precision_score,
    recall_score,
)

SRC_DIR = Path(__file__).resolve().parent
if str(SRC_DIR) not in sys.path:
    sys.path.insert(0, str(SRC_DIR))

from dataset_loader import (  # noqa: E402
    LABEL_TO_INT,
    create_leak_free_splits,
    load_processed_dataset,
)
from predict import load_model  # noqa: E402
from text_preprocessing import preprocess_batch  # noqa: E402

ML_DIR = SRC_DIR.parent
REPORTS_DIR = ML_DIR / "reports"
REVIEW_DIR = ML_DIR / "data" / "review"
RANDOM_SEED = 42


def evaluate_model() -> dict[str, Any]:
    pipeline, metadata = load_model()
    threshold = float(metadata["selected_threshold"])

    rows, dataset_hash = load_processed_dataset()
    splits = create_leak_free_splits(rows, dataset_hash, random_state=RANDOM_SEED)
    test_rows = splits.test

    X_test = preprocess_batch([r["message"] for r in test_rows])
    y_test = [LABEL_TO_INT[r["label"]] for r in test_rows]
    probs = pipeline.predict_proba(X_test)[:, 1]
    preds = [1 if p >= threshold else 0 for p in probs]

    acc = float(accuracy_score(y_test, preds))
    prec = float(precision_score(y_test, preds, zero_division=0))
    rec = float(recall_score(y_test, preds, zero_division=0))
    f1 = float(f1_score(y_test, preds, zero_division=0))

    cm = confusion_matrix(y_test, preds, labels=[0, 1])
    tn, fp, fn, tp = int(cm[0, 0]), int(cm[0, 1]), int(cm[1, 0]), int(cm[1, 1])
    clf_report_str = classification_report(
        y_test, preds, target_names=["legitimate", "scam"], digits=4
    )

    # Save confusion matrix plot
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(5, 4))
    im = ax.imshow(cm, cmap="Blues")
    ax.figure.colorbar(im, ax=ax)
    ax.set(
        xticks=[0, 1],
        yticks=[0, 1],
        xticklabels=["Legitimate", "Scam"],
        yticklabels=["Legitimate", "Scam"],
        xlabel="Predicted Label",
        ylabel="True Label",
        title=f"Confusion Matrix (Test Set, threshold={threshold:.2f})",
    )
    for i in range(2):
        for j in range(2):
            ax.text(j, i, str(cm[i, j]), ha="center", va="center", color="black")
    fig.tight_layout()
    fig.savefig(REPORTS_DIR / "confusion_matrix.png", dpi=150)
    plt.close(fig)

    # Save Precision-Recall curve
    p_curve, r_curve, _ = precision_recall_curve(y_test, probs)
    fig2, ax2 = plt.subplots(figsize=(5.5, 4))
    ax2.plot(r_curve, p_curve, linewidth=2)
    ax2.set(
        xlabel="Recall (Scam)",
        ylabel="Precision (Scam)",
        title="Precision-Recall Curve (Held-out Real-World Test Set)",
    )
    ax2.grid(alpha=0.3)
    fig2.tight_layout()
    fig2.savefig(REPORTS_DIR / "precision_recall_curve.png", dpi=150)
    plt.close(fig2)

    # Per-language evaluation
    by_lang: dict[str, list[tuple[int, int]]] = defaultdict(list)
    error_rows: list[dict[str, Any]] = []

    for row, y_true, y_pred, prob in zip(test_rows, y_test, preds, probs):
        by_lang[row["language"]].append((y_true, y_pred))
        if y_true != y_pred:
            err_cat = (
                "scam_predicted_as_legitimate"
                if y_true == 1
                else "legitimate_predicted_as_scam"
            )
            error_rows.append(
                {
                    "message_id": row["message_id"],
                    "language": row["language"],
                    "source": row["source"],
                    "true_label": "scam" if y_true == 1 else "legitimate",
                    "predicted_label": "scam" if y_pred == 1 else "legitimate",
                    "scam_score": round(float(prob), 4),
                    "error_category": err_cat,
                    "masked_message": row["message"][:220],
                }
            )

    REVIEW_DIR.mkdir(parents=True, exist_ok=True)
    with (REVIEW_DIR / "model_error_review.jsonl").open("w", encoding="utf-8") as f:
        for er in error_rows:
            f.write(json.dumps(er, ensure_ascii=False) + "\n")

    # Update metadata with final test metrics
    meta_path = ML_DIR / "models" / "model_metadata.json"
    metadata["test_metrics"] = {
        "test_count": len(y_test),
        "accuracy": round(acc, 4),
        "scam_precision": round(prec, 4),
        "scam_recall": round(rec, 4),
        "scam_f1": round(f1, 4),
        "tp": tp,
        "tn": tn,
        "fp": fp,
        "fn": fn,
    }
    meta_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    # Write evaluation_report.md
    eval_md = f"""# Evaluation Report — UPI Scam Shield (Phase 4 Baseline)

Evaluated on the **untouched, 100% real-world held-out test set** (`{len(y_test)}` messages, `0` synthetic rows, `0` group overlap with train/val) at threshold `{threshold:.2f}`.

## 1. Aggregate Metrics
- **Accuracy:** {acc:.4f}
- **Scam Precision:** {prec:.4f}
- **Scam Recall:** {rec:.4f}
- **Scam F1-Score:** {f1:.4f}

## 2. Confusion Matrix
- **True Positives (TP — Scam caught):** {tp}
- **True Negatives (TN — Legitimate cleared):** {tn}
- **False Positives (FP — Legitimate flagged as scam):** {fp}
- **False Negatives (FN — Scam missed):** {fn}

Visualizations: `ml/reports/confusion_matrix.png`, `ml/reports/precision_recall_curve.png`

## 3. Classification Report
```text
{clf_report_str.strip()}
```

## 4. Error Analysis Summary
- Total test errors written to `ml/data/review/model_error_review.jsonl`: **{len(error_rows)}**
- False Negatives (scam predicted as legitimate): **{fn}**
- False Positives (legitimate predicted as scam): **{fp}**
"""
    (REPORTS_DIR / "evaluation_report.md").write_text(eval_md, encoding="utf-8")

    # Write language_evaluation.md
    lang_lines = []
    for lang, pairs in sorted(by_lang.items(), key=lambda x: len(x[1]), reverse=True):
        n = len(pairs)
        if n < 10:
            lang_lines.append(
                f"| `{lang}` | {n} | Insufficient (< 10 test samples) | Insufficient | Insufficient | Insufficient |"
            )
        else:
            yt = [p[0] for p in pairs]
            yp = [p[1] for p in pairs]
            l_acc = accuracy_score(yt, yp)
            l_prec = precision_score(yt, yp, zero_division=0)
            l_rec = recall_score(yt, yp, zero_division=0)
            l_f1 = f1_score(yt, yp, zero_division=0)
            lang_lines.append(
                f"| `{lang}` | {n} | {l_acc:.4f} | {l_prec:.4f} | {l_rec:.4f} | {l_f1:.4f} |"
            )

    lang_md = """# Per-Language Evaluation Report — UPI Scam Shield (Phase 4 Baseline)

Languages with fewer than 10 held-out real-world test examples are marked **Insufficient** rather than reporting misleading statistics.

| Language | Test Count | Accuracy | Scam Precision | Scam Recall | Scam F1 |
|---|---:|---:|---:|---:|---:|
""" + "\n".join(lang_lines) + "\n"

    (REPORTS_DIR / "language_evaluation.md").write_text(lang_md, encoding="utf-8")
    return metadata["test_metrics"]


if __name__ == "__main__":
    metrics = evaluate_model()
    print(json.dumps(metrics, indent=2))
