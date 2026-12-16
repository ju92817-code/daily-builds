import unittest
from pathlib import Path

import density


SAMPLE = Path(__file__).with_name("sample_days.json")


class DensityTests(unittest.TestCase):
    def test_sample_days(self):
        report = density.load_trip(SAMPLE)
        first, second, third = report["days"]
        self.assertEqual(first["busy"], 360)
        self.assertEqual(first["rest"], 0)
        self.assertEqual(first["longest_gap"], 120)
        self.assertTrue(first["full"])
        self.assertFalse(first["has_rest"])
        self.assertEqual(second["busy"], 180)
        self.assertEqual(second["rest"], 90)
        self.assertEqual([gap["minutes"] for gap in second["gaps"]], [30, 30, 90])
        self.assertFalse(second["full"])
        self.assertEqual(third["busy"], 240)
        self.assertEqual(third["gaps"], [])
        self.assertEqual(third["longest_gap"], 0)
        text = density.render(report)
        self.assertIn("2026-05-01 full,no-rest", text)
        self.assertIn("████████████ 360m", text)
        self.assertIn("gap 13:00-15:00 120m", text)
        self.assertIn("gap none", text)

    def test_touching_blocks_are_not_a_gap_and_overlaps_fail(self):
        day = {
            "date": "2026-05-04",
            "blocks": [
                {"start": "10:00", "end": "11:00", "kind": "see", "title": "a"},
                {"start": "11:00", "end": "12:00", "kind": "eat", "title": "b"},
            ],
        }
        report = density.day_report(day)
        self.assertEqual(report["gaps"], [])
        self.assertEqual(report["busy"], 120)
        day["blocks"].append({"start": "11:30", "end": "12:30", "kind": "rest", "title": "c"})
        with self.assertRaises(ValueError):
            density.day_report(day)

    def test_end_before_start_fails(self):
        with self.assertRaises(ValueError):
            density.day_report({
                "date": "2026-05-04",
                "blocks": [{"start": "12:00", "end": "11:00", "kind": "rest", "title": "nap"}],
            })


    def test_example_file_matches_the_sample(self):
        expected = density.render(density.load_trip(SAMPLE))
        got = Path(__file__).with_name("example_output.txt").read_text(encoding="utf-8")
        self.assertEqual(got, expected)


if __name__ == "__main__":
    unittest.main()
