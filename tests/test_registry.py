import json
import unittest
from scripts.audit_registry import ROOT, validate

class RegistryTests(unittest.TestCase):
    def setUp(self):
        self.rows = json.loads((ROOT / "data/datasets.json").read_text())

    def test_valid_registry(self):
        self.assertEqual(len(validate(self.rows)), 4)

    def test_missing_field(self):
        del self.rows[0]["species"]
        with self.assertRaises(ValueError):
            validate(self.rows)

    def test_duplicate(self):
        with self.assertRaises(ValueError):
            validate(self.rows + self.rows[:1])

    def test_non_https(self):
        self.rows[0]["url"] = "http://www.ncbi.nlm.nih.gov/"
        with self.assertRaises(ValueError):
            validate(self.rows)

if __name__ == "__main__":
    unittest.main()
