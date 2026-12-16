import tempfile
import unittest
from pathlib import Path

import brewlog


class BrewLogTests(unittest.TestCase):
    def test_sample_averages_and_the_earlier_top_score(self):
        summary = brewlog.analyze(brewlog.load_rows(Path(__file__).with_name("sample_brews.csv")))
        self.assertEqual(summary["rows"], 10)
        by_name = {row["bean"]: row for row in summary["by_bean"]}
        self.assertEqual(by_name["Cerrado"]["count"], 3)
        self.assertAlmostEqual(by_name["Cerrado"]["avg_score"], 4.0)
        self.assertAlmostEqual(by_name["Cerrado"]["avg_ratio"], 49 / 3)
        self.assertAlmostEqual(by_name["Gedeb"]["avg_score"], 3.5)
        self.assertAlmostEqual(by_name["Gedeb"]["avg_ratio"], 16.25)
        self.assertAlmostEqual(by_name["Kirinyaga"]["avg_ratio"], 46 / 3)
        self.assertEqual(
            [(row["date"], row["mark"]) for row in summary["outside"]],
            [("2026-12-02", "short"), ("2026-12-07", "long")],
        )
        self.assertEqual(summary["best"]["date"], "2026-12-03")
        self.assertEqual(summary["best"]["bean"], "Cerrado")
        text = brewlog.render(summary)
        self.assertIn("avg_score=3.5", text)
        self.assertIn("avg_ratio=16.33", text)
        self.assertIn("210s", text)

    def test_edges_of_the_window_are_inside(self):
        rows = [
            {"date": "2026-12-01", "bean": "A", "dose_g": 15, "water_g": 240, "total_s": 120, "score": 3, "ratio": 16},
            {"date": "2026-12-02", "bean": "A", "dose_g": 15, "water_g": 240, "total_s": 210, "score": 4, "ratio": 16},
        ]
        self.assertEqual(brewlog.analyze(rows)["outside"], [])

    def test_bad_columns_and_scores(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "bad.csv"
            path.write_text("date,bean\n2026-12-01,Gedeb\n", encoding="utf-8")
            with self.assertRaises(ValueError):
                brewlog.load_rows(path)
            path.write_text(
                "date,bean,dose_g,water_g,total_s,score\n2026-12-01,Gedeb,15,240,160,6\n",
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                brewlog.load_rows(path)
            path.write_text(
                "date,bean,dose_g,water_g,total_s,score\n2026-02-31,Gedeb,15,240,160,3\n",
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                brewlog.load_rows(path)


    def test_example_file_matches_the_sample(self):
        expected = brewlog.render(brewlog.analyze(brewlog.load_rows(Path(__file__).with_name("sample_brews.csv"))))
        got = Path(__file__).with_name("example_output.txt").read_text(encoding="utf-8")
        self.assertEqual(got, expected)


if __name__ == "__main__":
    unittest.main()
