import unittest
from pathlib import Path

from summarize import allergen_for, load_meals, render, summarize

HERE = Path(__file__).resolve().parent


class SummarizeTests(unittest.TestCase):
    def test_sample_report(self):
        meals = load_meals(HERE / "sample_meals.json")
        summary = summarize(meals)
        self.assertEqual(len(summary["first"]), 11)
        self.assertEqual(summary["first"]["egg"]["date"], "2026-11-03")
        self.assertEqual(summary["groups"]["sesame"], [])
        self.assertEqual(summary["groups"]["peanut"], ["2026-11-08"])
        reactions = {(meal["food"], meal["reaction"]) for meal in summary["reactions"]}
        self.assertEqual(reactions, {("egg", "refused"), ("peanut butter", "rash"), ("broccoli", "gag")})
        text = render(meals)
        self.assertIn("not medical advice", text)
        self.assertIn("sesame: not in this log", text)
        self.assertEqual(text, (HERE / "example_output.txt").read_text(encoding="utf-8"))

    def test_eggplant_is_not_egg(self):
        self.assertIsNone(allergen_for("eggplant"))
        self.assertEqual(allergen_for("Egg"), "egg")


if __name__ == "__main__":
    unittest.main()
