import io
import json
import os
import unittest
from pathlib import Path
from unittest import mock

import brew_note


class BrewNoteTests(unittest.TestCase):
    def test_english_words_and_dose(self):
        report = brew_note.polish("15g, ran fast and sour")
        self.assertEqual(report["flags"], ["acidity-high", "flow-fast"])
        self.assertEqual(report["dose_g"], 15)
        text = brew_note.render(report)
        self.assertIn("acidity word: high, flow word: fast, 15 g.", text)
        self.assertIn("원두 15 g", text)

    def test_korean_substring_and_no_negation(self):
        report = brew_note.polish("너무 쓴맛이고 막힘 18 g")
        self.assertEqual(report["flags"], ["bitter-high", "flow-slow"])
        self.assertEqual(report["dose_g"], 18)
        sour = brew_note.polish("not sour")
        self.assertIn("acidity-high", sour["flags"])
        self.assertEqual(brew_note.polish("breakfast was fine")["flags"], [])

    def test_three_digit_grams_and_empty_notes(self):
        self.assertIsNone(brew_note.polish("used 150g and it was sweet")["dose_g"])
        self.assertIn("sweet", brew_note.polish("used 150g and it was sweet")["flags"])
        quiet = brew_note.polish("nice afternoon cup")
        self.assertEqual(quiet["flags"], [])
        self.assertIn("No taste or flow word matched.", brew_note.render(quiet))
        with self.assertRaises(ValueError):
            brew_note.polish("   ")

    def test_missing_key_and_fenced_json(self):
        with mock.patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(brew_note.MissingKey):
                brew_note.request_api("sour")
        os.environ["AI_API_KEY"] = "unit-test-placeholder"
        seen = {}

        class Response:
            def read(self):
                content = "```json\n" + json.dumps({
                    "flags": ["sour"],
                    "dose_g": 15,
                    "line_en": "Bright.",
                    "line_ko": "밝다.",
                }) + "\n```"
                return json.dumps({"choices": [{"message": {"content": content}}]}).encode("utf-8")

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

        def opener(request, timeout=0):
            seen["auth"] = request.get_header("Authorization")
            seen["timeout"] = timeout
            self.assertNotIn("unit-test-placeholder", request.data.decode("utf-8"))
            return Response()

        text = brew_note.request_api("15g sour", opener=opener)
        self.assertEqual(seen["auth"], "Bearer unit-test-placeholder")
        self.assertEqual(seen["timeout"], 20)
        self.assertIn("Bright.", text)
        self.assertNotIn("unit-test-placeholder", text)

        buffer = io.StringIO()
        with mock.patch("sys.stdout", buffer):
            brew_note.main(["brew_note.py", "nice afternoon cup"])
        self.assertIn("flags: none", buffer.getvalue())
        os.environ.pop("AI_API_KEY", None)


    def test_example_file_matches_three_notes(self):
        chunks = []
        for text in ["15g, ran fast and sour", "너무 쓴맛이고 막힘 18 g", "nice afternoon cup"]:
            chunks.append("note: " + text + "\n" + brew_note.render(brew_note.polish(text)))
        got = Path(__file__).with_name("example_output.txt").read_text(encoding="utf-8")
        self.assertEqual(got, "\n".join(chunks))


if __name__ == "__main__":
    unittest.main()
