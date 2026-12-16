"""Pick taste and flow words out of a short brew note.

The default is a word list, not a model. AI_API_KEY is read only with --api.
Negation is not understood: "not sour" still counts as sour.
"""

import argparse
import json
import os
import re
import sys
import urllib.request

EN_WORDS = {
    "acidity-high": ("sour", "bright"),
    "acidity-low": ("flat",),
    "bitter-high": ("bitter", "harsh"),
    "sweet": ("sweet",),
    "body-thin": ("hollow",),
    "flow-fast": ("fast", "rushed"),
    "flow-slow": ("slow", "choked"),
}
KO_WORDS = {
    "acidity-high": ("신맛", "시다"),
    "acidity-low": ("밍밍",),
    "bitter-high": ("쓴맛",),
    "sweet": ("단맛",),
    "body-thin": ("물맛",),
    "flow-fast": ("빨리",),
    "flow-slow": ("막힘", "느려"),
}
EN_PHRASE = {
    "acidity-high": "acidity word: high",
    "acidity-low": "acidity word: low",
    "bitter-high": "bitter word",
    "sweet": "sweet word",
    "body-thin": "thin-body word",
    "flow-fast": "flow word: fast",
    "flow-slow": "flow word: slow",
}
KO_PHRASE = {
    "acidity-high": "산미 단어: 높음",
    "acidity-low": "산미 단어: 낮음",
    "bitter-high": "쓴맛 단어",
    "sweet": "단맛 단어",
    "body-thin": "물맛 단어",
    "flow-fast": "흐름 단어: 빠름",
    "flow-slow": "흐름 단어: 느림",
}
DOSE_RE = re.compile(r"(?<!\d)(\d{1,2})\s*g\b", re.IGNORECASE)


class MissingKey(RuntimeError):
    pass


def polish(note):
    text = " ".join(str(note).split())
    if not text:
        raise ValueError("empty note")
    if len(text) > 240:
        raise ValueError("note longer than 240 characters")
    lowered = text.lower()
    flags = []
    for name in EN_WORDS:
        english = any(re.search(rf"\b{word}\b", lowered) for word in EN_WORDS[name])
        korean = any(word in text for word in KO_WORDS[name])
        if english or korean:
            flags.append(name)
    dose_match = DOSE_RE.search(text)
    dose = int(dose_match.group(1)) if dose_match else None
    return {"flags": flags, "dose_g": dose, "en": line_en(flags, dose), "ko": line_ko(flags, dose)}


def line_en(flags, dose):
    parts = [EN_PHRASE[flag] for flag in flags]
    if dose is not None:
        parts.append(f"{dose} g")
    if not parts:
        return "No taste or flow word matched."
    return ", ".join(parts) + "."


def line_ko(flags, dose):
    parts = [KO_PHRASE[flag] for flag in flags]
    if dose is not None:
        parts.append(f"원두 {dose} g")
    if not parts:
        return "맛·흐름 단어가 없습니다."
    return ", ".join(parts) + "."


def render(report):
    flags = ", ".join(report["flags"]) if report["flags"] else "none"
    dose = "none" if report["dose_g"] is None else str(report["dose_g"])
    return f"flags: {flags}\ndose_g: {dose}\nen: {report['en']}\nko: {report['ko']}\n"


def strip_fence(text):
    lines = text.strip().splitlines()
    if lines and lines[0].startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].startswith("```"):
        lines = lines[:-1]
    return "\n".join(lines).strip()


def parse_api_content(text):
    data = json.loads(strip_fence(text))
    if not isinstance(data, dict) or "line_en" not in data or "line_ko" not in data:
        raise ValueError("shape")
    return data


def render_api(data):
    flags = data.get("flags")
    if not isinstance(flags, list):
        flags = []
    flag_text = ", ".join(str(flag) for flag in flags) or "none"
    dose = data.get("dose_g", None)
    dose_text = "none" if dose is None else str(dose)
    return f"flags: {flag_text}\ndose_g: {dose_text}\nen: {data['line_en']}\nko: {data['line_ko']}\n"


def build_payload(note, model):
    return {
        "model": model,
        "temperature": 0.2,
        "messages": [
            {
                "role": "system",
                "content": (
                    "Turn one brew note into JSON with flags (a list of short English tags), "
                    "dose_g (an integer or null), line_en, and line_ko. "
                    "Do not invent a correct recipe or a brew time."
                ),
            },
            {"role": "user", "content": note},
        ],
    }


def request_api(note, opener=urllib.request.urlopen):
    key = os.environ.get("AI_API_KEY", "").strip()
    if not key:
        raise MissingKey("AI_API_KEY is not set. Run without --api to use the word list.")
    base = os.environ.get("AI_API_BASE", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("AI_MODEL", "gpt-4o-mini")
    request = urllib.request.Request(
        base + "/chat/completions",
        data=json.dumps(build_payload(note, model)).encode("utf-8"),
        headers={"Authorization": "Bearer " + key, "Content-Type": "application/json"},
        method="POST",
    )
    with opener(request, timeout=20) as response:
        body = json.loads(response.read().decode("utf-8"))
    content = body["choices"][0]["message"]["content"]
    try:
        return render_api(parse_api_content(content))
    except (json.JSONDecodeError, ValueError, KeyError, TypeError):
        return "API reply was not the expected JSON.\n" + content + "\n"


def main(argv):
    parser = argparse.ArgumentParser(description="Pick words out of a brew note.")
    parser.add_argument("note", nargs="+")
    parser.add_argument("--api", action="store_true")
    args = parser.parse_args(argv[1:])
    note = " ".join(args.note)
    if args.api:
        sys.stdout.write(request_api(note))
        return
    try:
        sys.stdout.write(render(polish(note)))
    except ValueError as exc:
        sys.stdout.write(str(exc) + "\n")


if __name__ == "__main__":
    try:
        main(sys.argv)
    except MissingKey as exc:
        sys.stderr.write(str(exc) + "\n")
        sys.exit(2)
