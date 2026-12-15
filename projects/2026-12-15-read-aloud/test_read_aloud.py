import json
import os
import unittest
from unittest import mock

import read_aloud


class ReadAloudTests(unittest.TestCase):
    def test_known_themes_are_eight_short_lines(self):
        for theme in ("ball", "공", "duck", "비"):
            lines = read_aloud.compose(theme)
            self.assertEqual(len(lines), 8)
            self.assertTrue(all(theme.casefold() in line.casefold() or theme in line for line in lines))
            self.assertTrue(all(len(line) <= 40 for line in lines))

    def test_generic_word_repeats_without_invented_particles(self):
        lines = read_aloud.compose("cup")
        self.assertEqual(len(lines), 8)
        self.assertIn("cup", lines[0].lower())
        korean = read_aloud.compose("컵")
        self.assertIn("컵", korean[0])

    def test_rejects_empty_and_newlines(self):
        with self.assertRaises(ValueError):
            read_aloud.compose("   ")
        with self.assertRaises(ValueError):
            read_aloud.compose("ball\nball")

    def test_mock_main_does_not_use_network(self):
        with mock.patch("read_aloud.urllib.request.urlopen", side_effect=AssertionError("network")):
            buffer = mock.Mock()
            with mock.patch("sys.stdout") as stdout:
                stdout.write = buffer
                read_aloud.main(["read_aloud.py", "ball"])
        written = "".join(call.args[0] for call in buffer.call_args_list)
        self.assertTrue(written.startswith("mock: ball"))

    def test_api_rejects_missing_key_and_parses_eight_lines(self):
        os.environ.pop("AI_API_KEY", None)
        with self.assertRaises(read_aloud.MissingKey):
            read_aloud.request_api("ball")
        os.environ["AI_API_KEY"] = "unit-test-placeholder"

        class Response:
            def read(self):
                lines = "\n".join(f"Line {i} ball" for i in range(1, 9))
                return json.dumps({"choices": [{"message": {"content": lines}}]}).encode("utf-8")

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

        text = read_aloud.request_api("ball", opener=lambda request, timeout=0: Response())
        self.assertTrue(text.startswith("api: ball"))
        self.assertEqual(text.strip().count("\n"), 8)
        self.assertNotIn("unit-test-placeholder", text)
        os.environ.pop("AI_API_KEY", None)


if __name__ == "__main__":
    unittest.main()
