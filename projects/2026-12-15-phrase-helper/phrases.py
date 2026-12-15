"""Travel phrases. Mock list by default. Optional OpenAI-compatible API if you opt in.

The API key is read from the AI_API_KEY environment variable. It is not stored here.
"""

import json
import os
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent


class MissingKey(RuntimeError):
    pass


def load_mock(path=None):
    target = Path(path) if path else HERE / "mock_phrases.json"
    return json.loads(target.read_text(encoding="utf-8"))


def render_entry(key, entry):
    lines = [f"{key}: {entry['title_ko']} / {entry['title_en']}"]
    for phrase in entry["phrases"]:
        lines.append("KO " + phrase["ko"])
        lines.append("EN " + phrase["en"])
    return "\n".join(lines) + "\n"


def list_keys(data):
    lines = ["situations"]
    for key, entry in data.items():
        lines.append(f"- {key}: {entry['title_ko']}")
    return "\n".join(lines) + "\n"


def strip_fence(text):
    lines = text.strip().splitlines()
    if lines and lines[0].startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].startswith("```"):
        lines = lines[:-1]
    return "\n".join(lines).strip()


def build_payload(situation, model):
    return {
        "model": model,
        "temperature": 0.4,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Write three short travel phrases a traveler can say. "
                    "Return JSON with title_ko, title_en, and phrases: a list of {ko, en}. "
                    "Do not give medical doses."
                ),
            },
            {"role": "user", "content": situation},
        ],
    }


def parse_api_content(text):
    data = json.loads(strip_fence(text))
    if "phrases" not in data:
        raise ValueError("API JSON has no phrases")
    return data


def request_api(situation, opener=urllib.request.urlopen):
    key = os.environ.get("AI_API_KEY", "").strip()
    if not key:
        raise MissingKey("AI_API_KEY is not set. Run without --api to use the built-in phrases.")
    base = os.environ.get("AI_API_BASE", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("AI_MODEL", "gpt-4o-mini")
    payload = build_payload(situation, model)
    raw = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        base + "/chat/completions",
        data=raw,
        headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
        method="POST",
    )
    with opener(request, timeout=20) as response:
        body = json.loads(response.read().decode("utf-8"))
    content = body["choices"][0]["message"]["content"]
    try:
        entry = parse_api_content(content)
    except (json.JSONDecodeError, ValueError, KeyError):
        return "API reply was not the expected JSON.\n" + content + "\n"
    return render_entry("api", entry)


def main(argv):
    data = load_mock()
    args = argv[1:]
    use_api = "--api" in args
    keys = [arg for arg in args if arg != "--api"]
    if not keys:
        sys.stdout.write(list_keys(data))
        return
    situation = keys[0]
    if use_api:
        sys.stdout.write(request_api(situation))
        return
    if situation not in data:
        known = ", ".join(data)
        sys.stdout.write(f"unknown situation: {situation}\nknown: {known}\n")
        return
    sys.stdout.write(render_entry(situation, data[situation]))


if __name__ == "__main__":
    try:
        main(sys.argv)
    except MissingKey as exc:
        sys.stderr.write(str(exc) + "\n")
        sys.exit(2)
