import json
import tempfile
import unittest
from pathlib import Path

from rollup import load_rows, render, rollup

HERE = Path(__file__).resolve().parent


class RollupTests(unittest.TestCase):
    def test_sample_totals(self):
        rows = load_rows(HERE / "sample_expenses.csv")
        summary = rollup(rows)
        self.assertEqual(summary["total"], 237400)
        self.assertEqual(summary["by_day"]["2026-12-01"], 119400)
        self.assertEqual(summary["by_day"]["2026-12-02"], 51200)
        self.assertEqual(summary["by_day"]["2026-12-03"], 66800)
        self.assertEqual(summary["by_category"]["food"], 54000)
        self.assertEqual(summary["by_category"]["transit"], 64400)
        self.assertEqual(summary["largest"]["amount_krw"], 88000)
        self.assertEqual(summary["largest"]["category"], "stay")
        self.assertEqual(sum(summary["by_category"].values()), summary["total"])
        text = render(summary)
        self.assertEqual(text, (HERE / "example_output.txt").read_text(encoding="utf-8"))

    def test_rejects_negative(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "bad.csv"
            path.write_text(
                "date,place,category,amount_krw,note\n2026-01-01,X,food,-1,no\n",
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                load_rows(path)

    def test_json_out_matches_summary(self):
        rows = load_rows(HERE / "sample_expenses.csv")
        summary = rollup(rows)
        with tempfile.TemporaryDirectory() as tmp:
            out = Path(tmp) / "summary.json"
            out.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            self.assertEqual(json.loads(out.read_text(encoding="utf-8"))["total"], 237400)


if __name__ == "__main__":
    unittest.main()
