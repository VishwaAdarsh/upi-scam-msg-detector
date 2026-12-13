"""
Dataset loader and leak-free group-based splitter for UPI Scam Shield (Phase 4).
Guarantees:
- Synthetic rows (is_synthetic=True) never enter validation or test sets.
- Related messages sharing a split_group_id never leak across train/val/test.
"""
import hashlib
import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from sklearn.model_selection import GroupShuffleSplit

ML_DIR = Path(__file__).resolve().parent.parent
DEFAULT_DATASET_PATH = ML_DIR / "data" / "processed" / "upi_scam_dataset.jsonl"

LABEL_TO_INT = {"legitimate": 0, "scam": 1}
INT_TO_LABEL = {0: "legitimate", 1: "scam"}


@dataclass
class DatasetSplits:
    train: list[dict[str, Any]]
    val: list[dict[str, Any]]
    test: list[dict[str, Any]]
    dataset_hash: str


def compute_file_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:16]


def load_processed_dataset(path: Path = DEFAULT_DATASET_PATH) -> tuple[list[dict[str, Any]], str]:
    if not path.exists():
        raise FileNotFoundError(f"Processed dataset not found at {path}")
    rows: list[dict[str, Any]] = []
    with path.open("r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                rows.append(json.loads(line))
    return rows, compute_file_hash(path)


def create_leak_free_splits(
    rows: list[dict[str, Any]],
    dataset_hash: str,
    random_state: int = 42,
) -> DatasetSplits:
    """
    Splits real-world rows by split_group_id into 70% train / 15% val / 15% test.
    Synthetic rows are appended ONLY to train so val and test remain 100% real-world.
    """
    real_rows = [r for r in rows if not r.get("is_synthetic", False)]
    synthetic_rows = [r for r in rows if r.get("is_synthetic", False)]

    real_groups = [r.get("split_group_id", r["message_id"]) for r in real_rows]

    # Step 1: 85% train+val vs 15% held-out real-world test
    gss_test = GroupShuffleSplit(n_splits=1, test_size=0.15, random_state=random_state)
    train_val_idx, test_idx = next(gss_test.split(real_rows, groups=real_groups))

    train_val_rows = [real_rows[i] for i in train_val_idx]
    test_rows = [real_rows[i] for i in test_idx]
    train_val_groups = [real_groups[i] for i in train_val_idx]

    # Step 2: From remaining 85%, take ~17.65% (= 15% of total) as validation
    gss_val = GroupShuffleSplit(n_splits=1, test_size=0.1765, random_state=random_state)
    train_idx, val_idx = next(gss_val.split(train_val_rows, groups=train_val_groups))

    train_real_rows = [train_val_rows[i] for i in train_idx]
    val_rows = [train_val_rows[i] for i in val_idx]

    # Combine real training rows with controlled synthetic rows (train only!)
    train_rows = train_real_rows + synthetic_rows

    # Verify zero group leakage across splits
    train_g = {r.get("split_group_id", r["message_id"]) for r in train_rows}
    val_g = {r.get("split_group_id", r["message_id"]) for r in val_rows}
    test_g = {r.get("split_group_id", r["message_id"]) for r in test_rows}

    assert not (train_g & val_g), "Group leakage detected between train and val!"
    assert not (train_g & test_g), "Group leakage detected between train and test!"
    assert not (val_g & test_g), "Group leakage detected between val and test!"
    assert all(not r.get("is_synthetic", False) for r in val_rows), "Synthetic row in val!"
    assert all(not r.get("is_synthetic", False) for r in test_rows), "Synthetic row in test!"

    return DatasetSplits(
        train=train_rows,
        val=val_rows,
        test=test_rows,
        dataset_hash=dataset_hash,
    )
