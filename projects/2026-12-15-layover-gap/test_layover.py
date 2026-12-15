import unittest
from pathlib import Path

from layover import connections, load_trip, render

HERE = Path(__file__).resolve().parent


class LayoverTests(unittest.TestCase):
    def test_sample_flags_two_short_and_one_overnight(self):
        name, legs = load_trip(HERE / "sample_trip.json")
        gaps = connections(legs, 75)
        self.assertEqual([gap["kind"] for gap in gaps], ["short", "overnight", "short"])
        self.assertEqual([gap["minutes"] for gap in gaps], [40, 19 * 60 + 45, 50])
        text = render(name, legs, gaps, 75)
        self.assertEqual(text, (HERE / "example_output.txt").read_text(encoding="utf-8"))

    def test_tighter_threshold_drops_the_short_flags(self):
        _, legs = load_trip(HERE / "sample_trip.json")
        kinds = [gap["kind"] for gap in connections(legs, 30)]
        self.assertEqual(kinds, ["ok", "overnight", "ok"])


if __name__ == "__main__":
    unittest.main()
