"""Eight short lines to read aloud. Mock themes need no key. Optional API if you opt in.

AI_API_KEY is read from the environment only when --api is passed.
"""

import json
import os
import sys
import urllib.request

THEMES = {
    "ball": [
        "Ball.",
        "Ball, ball.",
        "A round ball.",
        "The ball can bounce.",
        "Red ball.",
        "I see the ball.",
        "Ball again.",
        "Bye, ball.",
    ],
    "공": [
        "공.",
        "공, 공.",
        "동글동글 공.",
        "공이 통통.",
        "빨간 공.",
        "공 봐.",
        "또 공.",
        "잘가, 공.",
    ],
    "duck": [
        "Duck.",
        "Duck, duck.",
        "A yellow duck.",
        "The duck says quack.",
        "Little duck.",
        "I see the duck.",
        "Duck again.",
        "Bye, duck.",
    ],
    "오리": [
        "오리.",
        "오리, 오리.",
        "노란 오리.",
        "오리가 꽥.",
        "작은 오리.",
        "오리 봐.",
        "또 오리.",
        "잘가, 오리.",
    ],
    "bus": [
        "Bus.",
        "Bus, bus.",
        "A big bus.",
        "The bus says beep.",
        "Wheels on the bus.",
        "I see the bus.",
        "Bus again.",
        "Bye, bus.",
    ],
    "버스": [
        "버스.",
        "버스, 버스.",
        "큰 버스.",
        "버스가 빵빵.",
        "바퀴 버스.",
        "버스 봐.",
        "또 버스.",
        "잘가, 버스.",
    ],
    "rain": [
        "Rain.",
        "Rain, rain.",
        "Wet rain.",
        "Rain on the window.",
        "Drip, drip.",
        "I hear the rain.",
        "Rain again.",
        "Bye, rain.",
    ],
    "비": [
        "비.",
        "비, 비.",
        "촉촉한 비.",
        "창에 비.",
        "톡톡 비.",
        "비 봐.",
        "또 비.",
        "잘가, 비.",
    ],
}


class MissingKey(RuntimeError):
    pass


def has_hangul(word):
    return any("가" <= char <= "힣" for char in word)


def generic_lines(word):
    if has_hangul(word):
        return [
            f"{word}.",
            f"{word}, {word}.",
            f"작은 {word}.",
            f"{word} 봐.",
            f"안녕, {word}.",
            f"또 {word}.",
            f"하나 더, {word}.",
            f"잘가, {word}.",
        ]
    return [
        f"{word}.",
        f"{word}, {word}.",
        f"Little {word}.",
        f"I see {word}.",
        f"Hello, {word}.",
        f"{word} again.",
        f"One more {word}.",
        f"Bye, {word}.",
    ]


def clean_theme(theme):
    raw = str(theme)
    if any(char in raw for char in "\n\r\t{}<>"):
        raise ValueError("theme has characters this demo does not accept")
    word = " ".join(raw.strip().split())
    if not word or len(word) > 24:
        raise ValueError("theme must be 1–24 characters")
    return word


def compose(theme):
    word = clean_theme(theme)
    lines = THEMES.get(word.casefold(), THEMES.get(word, generic_lines(word)))
    return list(lines)


def render(theme, lines, source):
    body = "\n".join(lines)
    return f"{source}: {theme}\n{body}\n"


def request_api(theme, opener=urllib.request.urlopen):
    key = os.environ.get("AI_API_KEY", "").strip()
    if not key:
        raise MissingKey("AI_API_KEY is not set. Run without --api for the built-in lines.")
    word = clean_theme(theme)
    base = os.environ.get("AI_API_BASE", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("AI_MODEL", "gpt-4o-mini")
    payload = {
        "model": model,
        "temperature": 0.6,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Write exactly 8 very short lines a parent can read to a one-year-old. "
                    "Repeat the theme word. No fear, no violence, no numbering."
                ),
            },
            {"role": "user", "content": word},
        ],
    }
    request = urllib.request.Request(
        base + "/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
        method="POST",
    )
    with opener(request, timeout=20) as response:
        body = json.loads(response.read().decode("utf-8"))
    content = body["choices"][0]["message"]["content"].strip()
    lines = [line.strip() for line in content.splitlines() if line.strip()]
    if len(lines) != 8:
        return "API did not return 8 lines. Showing the reply as-is.\n" + content + "\n"
    return render(word, lines, "api")


def main(argv):
    args = [arg for arg in argv[1:] if arg != "--api"]
    use_api = "--api" in argv[1:]
    if not args or args[0] == "--list":
        sys.stdout.write("themes: " + ", ".join(THEMES) + "\n")
        return
    if use_api:
        sys.stdout.write(request_api(args[0]))
        return
    lines = compose(args[0])
    sys.stdout.write(render(clean_theme(args[0]), lines, "mock"))


if __name__ == "__main__":
    try:
        main(sys.argv)
    except MissingKey as exc:
        sys.stderr.write(str(exc) + "\n")
        sys.exit(2)
    except ValueError as exc:
        sys.stderr.write(str(exc) + "\n")
        sys.exit(1)
