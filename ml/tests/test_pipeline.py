import json
import sys
import unittest
from pathlib import Path

ML_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ML_DIR / "src"))

from preprocess import mask_and_extract_indicators, normalize_text  # noqa: E402
from schema import APPROVED_LABELS, APPROVED_LANGUAGES, APPROVED_SCAM_TYPES, validate_record  # noqa: E402


def load_jsonl(path: Path) -> list[dict]:
    with path.open("r", encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]


class TestDatasetPipeline(unittest.TestCase):
    def test_processed_dataset_exists_and_valid_schema(self) -> None:
        processed_path = ML_DIR / "data" / "processed" / "upi_scam_dataset.jsonl"
        self.assertTrue(processed_path.exists())
        rows = load_jsonl(processed_path)
        self.assertGreater(len(rows), 0)

        for row in rows:
            errors = validate_record(row)
            self.assertEqual(errors, [], f"Schema errors for {row.get('message_id')}: {errors}")
            self.assertTrue(row["message"].strip())
            self.assertIn(row["label"], APPROVED_LABELS)
            self.assertIn(row["language"], APPROVED_LANGUAGES)
            self.assertIn(row["scam_type"], APPROVED_SCAM_TYPES)

    def test_evaluation_candidates_exclude_synthetic(self) -> None:
        eval_path = ML_DIR / "data" / "evaluation" / "real_eval_candidates.jsonl"
        self.assertTrue(eval_path.exists())
        rows = load_jsonl(eval_path)
        self.assertGreater(len(rows), 0)
        for row in rows:
            self.assertFalse(row["is_synthetic"], "Synthetic data leaked into evaluation set")

    def test_sensitive_data_masking_preserves_scripts(self) -> None:
        raw = "तुमचे OTP 482910 आणि UPI ID user@okaxis किंवा +91 9876543210 शेअर करू नका. Card 4111 2222 3333 4444."
        norm = normalize_text(raw)
        masked, indicators = mask_and_extract_indicators(norm)
        self.assertIn("तुमचे", masked)
        self.assertIn("शेअर करू नका", masked)
        self.assertNotIn("482910", masked)
        self.assertNotIn("user@okaxis", masked)
        self.assertNotIn("9876543210", masked)
        self.assertNotIn("4111 2222 3333 4444", masked)
        self.assertTrue(indicators["has_phone"])
        self.assertTrue(indicators["has_upi_id"])

    def test_raw_and_processed_are_separate(self) -> None:
        raw_dir = ML_DIR / "data" / "raw"
        processed_dir = ML_DIR / "data" / "processed"
        self.assertNotEqual(raw_dir.resolve(), processed_dir.resolve())
        self.assertTrue(any(raw_dir.iterdir()))


if __name__ == "__main__":
    unittest.main()
