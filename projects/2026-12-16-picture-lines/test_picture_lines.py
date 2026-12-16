import json
import os
import unittest
from pathlib import Path
from unittest import mock

import picture_lines


class PictureLineTests(unittest.TestCase):
    def test_four_english_words_fill_four_pages(self):
        result = picture_lines.mock_lines(["cup", "rain", "shoe", "bus"])
        self.assertEqual(result["lang"], "en")
        self.assertEqual(result["lines"][1], "Page 2. cup meets rain.")
        self.assertEqual(result["lines"][3], "Page 4. Bye, bus.")
        self.assertEqual(len(result["lines"]), 4)

    def test_shorter_lists_repeat_the_last_word(self):
        lines = picture_lines.mock_lines(["cup"])["lines"]
        self.assertTrue(all("cup" in line for line in lines))
        self.assertEqual(picture_lines.mock_lines(["cup", "rain"])["lines"][3], "Page 4. Bye, rain.")

    def test_hangul_switches_the_frame_even_when_mixed(self):
        result = picture_lines.mock_lines(["ball", "공"])
        self.assertEqual(result["lang"], "ko")
        self.assertEqual(result["lines"][0], "1쪽. ball.")
        self.assertEqual(result["lines"][2], "3쪽. 공 봐.")

    def test_bad_words_and_the_api_shape(self):
        with self.assertRaises(ValueError):
            picture_lines.normalize(["cup", "rain", "shoe", "bus", "hat"])
        with self.assertRaises(ValueError):
            picture_lines.normalize(["cup2"])
        with mock.patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(picture_lines.MissingKey):
                picture_lines.request_api(["cup"])
        os.environ["AI_API_KEY"] = "unit-test-placeholder"

        class Response:
            def read(self):
                content = json.dumps({"lines": ["하나", "둘", "셋", "넷"]})
                return json.dumps({"choices": [{"message": {"content": content}}]}).encode("utf-8")

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

        def opener(request, timeout=0):
            self.assertEqual(request.get_header("Authorization"), "Bearer unit-test-placeholder")
            self.assertNotIn("unit-test-placeholder", request.data.decode("utf-8"))
            return Response()

        text = picture_lines.request_api(["cup", "rain"], opener=opener)
        self.assertEqual(text, "하나\n둘\n셋\n넷\n")
        os.environ.pop("AI_API_KEY", None)


    def test_example_file_matches_both_frames(self):
        blocks = [
            "cup rain shoe bus\n" + picture_lines.render(picture_lines.mock_lines(["cup", "rain", "shoe", "bus"])),
            "ball 공\n" + picture_lines.render(picture_lines.mock_lines(["ball", "공"])),
        ]
        got = Path(__file__).with_name("example_output.txt").read_text(encoding="utf-8")
        self.assertEqual(got, "\n".join(blocks))


if __name__ == "__main__":
    unittest.main()
