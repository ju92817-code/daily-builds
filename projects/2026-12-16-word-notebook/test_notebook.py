import tempfile
import unittest
from pathlib import Path

import notebook


SAMPLE = Path(__file__).with_name("sample_words.json")


class NotebookTests(unittest.TestCase):
    def test_sample_window_ending_16_december(self):
        summary = notebook.summarize(notebook.load_entries(SAMPLE), "2026-12-16")
        self.assertEqual(summary["entries"], 12)
        self.assertEqual(len(summary["words"]), 6)
        ball = summary["words"]["ball"]
        self.assertEqual(ball["first"].isoformat(), "2026-12-10")
        self.assertEqual(ball["place"], "park")
        self.assertEqual(ball["times"], 4)
        self.assertEqual(ball["clear"], 4)
        self.assertEqual(summary["words"]["up"]["clear"], 1)
        self.assertEqual(summary["new_words"], ["ball", "milk", "shoe", "up"])
        self.assertEqual(summary["again"], ["mama"])
        self.assertEqual(summary["quiet"], ["cat"])
        self.assertEqual(summary["never_clear"], ["milk"])
        text = notebook.render(summary)
        self.assertIn("window: 2026-12-10 .. 2026-12-16", text)
        self.assertIn("- ball: 2026-12-10 park, 4 times, clear 4", text)

    def test_a_later_today_keeps_only_the_new_window(self):
        summary = notebook.summarize(notebook.load_entries(SAMPLE), "2026-12-20")
        self.assertEqual(summary["start"].isoformat(), "2026-12-14")
        self.assertEqual(summary["new_words"], ["shoe"])
        self.assertEqual(summary["again"], ["ball", "milk", "up"])
        self.assertEqual(summary["quiet"], ["cat", "mama"])

    def test_future_rows_and_unclear_flags_are_refused(self):
        entries = notebook.load_entries(SAMPLE)
        with self.assertRaises(ValueError):
            notebook.summarize(entries, "2026-12-15")
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "words.json"
            path.write_text(
                '[{"date":"2026-12-16","word":"milk2","clear":false,"place":"home"}]',
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                notebook.load_entries(path)
            path.write_text(
                '[{"date":"2026-12-16","word":"milk","clear":"false","place":"home"}]',
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                notebook.load_entries(path)


    def test_example_file_matches_the_sample(self):
        expected = notebook.render(notebook.summarize(notebook.load_entries(SAMPLE), "2026-12-16"))
        got = Path(__file__).with_name("example_output.txt").read_text(encoding="utf-8")
        self.assertEqual(got, expected)


if __name__ == "__main__":
    unittest.main()
