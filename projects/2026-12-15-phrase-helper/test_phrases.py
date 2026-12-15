import io
import json
import os
import unittest
from unittest import mock

import phrases


class PhraseTests(unittest.TestCase):
    def test_mock_order_has_both_languages(self):
        data = phrases.load_mock()
        text = phrases.render_entry("order-coffee", data["order-coffee"])
        self.assertIn("아메리카노", text)
        self.assertIn("One americano", text)
        self.assertIn("order-coffee", phrases.list_keys(data))

    def test_unknown_situation_does_not_call_network(self):
        with mock.patch("phrases.urllib.request.urlopen", side_effect=AssertionError("network")):
            buffer = io.StringIO()
            with mock.patch("sys.stdout", buffer):
                phrases.main(["phrases.py", "not-a-place"])
        self.assertIn("unknown situation", buffer.getvalue())

    def test_missing_key(self):
        with mock.patch.dict(os.environ, {"AI_API_KEY": ""}, clear=False):
            os.environ.pop("AI_API_KEY", None)
            with self.assertRaises(phrases.MissingKey):
                phrases.request_api("order-coffee")

    def test_api_parse_uses_header_and_does_not_print_key(self):
        os.environ["AI_API_KEY"] = "unit-test-placeholder"
        seen = {}

        class Response:
            def read(self):
                content = json.dumps({
                    "title_ko": "테스트",
                    "title_en": "Test",
                    "phrases": [{"ko": "안녕", "en": "Hello"}],
                })
                return json.dumps({"choices": [{"message": {"content": content}}]}).encode("utf-8")

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

        def opener(request, timeout=0):
            seen["auth"] = request.get_header("Authorization")
            seen["timeout"] = timeout
            return Response()

        text = phrases.request_api("카페", opener=opener)
        self.assertEqual(seen["auth"], "Bearer unit-test-placeholder")
        self.assertIn("안녕", text)
        self.assertNotIn("unit-test-placeholder", text)
        os.environ.pop("AI_API_KEY", None)

    def test_fence_stripping(self):
        raw = "```json\n{\"phrases\": []}\n```"
        self.assertEqual(phrases.strip_fence(raw), "{\"phrases\": []}")


if __name__ == "__main__":
    unittest.main()
