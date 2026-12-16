"""Four picture-book lines from one to four words.

Mock frames need no key. AI_API_KEY is read only with --api.
The frames are fixed. Missing words repeat the last word.
"""

import json
import os
import re
import sys
import urllib.request

WORD = re.compile(r"^[A-Za-z가-힣][A-Za-z가-힣-]{0,11}$")


class MissingKey(RuntimeError):
    pass


def normalize(words):
    if not 1 <= len(words) <= 4:
        raise ValueError("use 1 to 4 words")
    clean = []
    for word in words:
        if not isinstance(word, str) or not WORD.fullmatch(word):
            raise ValueError("bad word: " + str(word))
        clean.append(word)
    return clean


def pad(words):
    padded = list(words)
    while len(padded) < 4:
        padded.append(padded[-1])
    return padded


def has_hangul(words):
    return any("가" <= ch <= "힣" for word in words for ch in word)


def mock_lines(words):
    clean = normalize(words)
    a, b, c, d = pad(clean)
    if has_hangul(clean):
        lines = [
            f"1쪽. {a}.",
            f"2쪽. {a}, {b}.",
            f"3쪽. {c} 봐.",
            f"4쪽. 잘가, {d}.",
        ]
        lang = "ko"
    else:
        lines = [
            f"Page 1. {a} is on the page.",
            f"Page 2. {a} meets {b}.",
            f"Page 3. Look, {c}.",
            f"Page 4. Bye, {d}.",
        ]
        lang = "en"
    return {"lang": lang, "lines": lines}


def render(result):
    return "\n".join(result["lines"]) + "\n"


def strip_fence(text):
    lines = text.strip().splitlines()
    if lines and lines[0].startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].startswith("```"):
        lines = lines[:-1]
    return "\n".join(lines).strip()


def parse_api_content(text):
    data = json.loads(strip_fence(text))
    lines = data.get("lines") if isinstance(data, dict) else None
    if (
        not isinstance(lines, list)
        or len(lines) != 4
        or not all(isinstance(line, str) and 1 <= len(line) <= 120 for line in lines)
    ):
        raise ValueError("shape")
    return lines


def build_payload(words, model):
    return {
        "model": model,
        "temperature": 0.4,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Write exactly four short picture-book lines for a toddler, using only the given words. "
                    'Return JSON: {"lines": ["...", "...", "...", "..."]}. '
                    "No extra characters, no lesson, no scary event."
                ),
            },
            {"role": "user", "content": " ".join(words)},
        ],
    }


def request_api(words, opener=urllib.request.urlopen):
    key = os.environ.get("AI_API_KEY", "").strip()
    if not key:
        raise MissingKey("AI_API_KEY is not set. Run without --api to use the fixed frames.")
    base = os.environ.get("AI_API_BASE", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("AI_MODEL", "gpt-4o-mini")
    request = urllib.request.Request(
        base + "/chat/completions",
        data=json.dumps(build_payload(words, model)).encode("utf-8"),
        headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
        method="POST",
    )
    with opener(request, timeout=20) as response:
        body = json.loads(response.read().decode("utf-8"))
    content = body["choices"][0]["message"]["content"]
    try:
        return render({"lines": parse_api_content(content)})
    except (json.JSONDecodeError, ValueError, KeyError, TypeError):
        return "API reply was not the expected JSON.\n" + content + "\n"


def main(argv):
    args = argv[1:]
    use_api = "--api" in args
    words = [arg for arg in args if arg != "--api"]
    if not words:
        sys.stdout.write("give 1 to 4 words\n")
        return
    try:
        clean = normalize(words)
    except ValueError as exc:
        sys.stdout.write(str(exc) + "\n")
        return
    if use_api:
        sys.stdout.write(request_api(clean))
        return
    sys.stdout.write(render(mock_lines(clean)))


if __name__ == "__main__":
    try:
        main(sys.argv)
    except MissingKey as exc:
        sys.stderr.write(str(exc) + "\n")
        sys.exit(2)
