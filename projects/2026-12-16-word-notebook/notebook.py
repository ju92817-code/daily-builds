"""Count words in a fictional toddler notebook. Not a language assessment."""

import json
import sys
from datetime import datetime, timedelta
from pathlib import Path


def load_entries(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    if not isinstance(data, list) or not data:
        raise ValueError("entries")
    entries = []
    for raw in data:
        if not isinstance(raw, dict):
            raise ValueError("entry")
        word = str(raw.get("word", "")).strip().casefold()
        if not word or len(word) > 12 or word.startswith("-"):
            raise ValueError("word")
        if not all(ch.isalpha() or ch == "-" for ch in word):
            raise ValueError("word")
        clear = raw.get("clear")
        if not isinstance(clear, bool):
            raise ValueError("clear")
        try:
            day = datetime.strptime(str(raw.get("date", "")), "%Y-%m-%d").date()
        except ValueError:
            raise ValueError("date") from None
        place = str(raw.get("place", "")).strip()
        if not place or len(place) > 24:
            raise ValueError("place")
        entries.append({"date": day, "word": word, "clear": clear, "place": place})
    return entries


def summarize(entries, today):
    if isinstance(today, str):
        today = datetime.strptime(today, "%Y-%m-%d").date()
    start = today - timedelta(days=6)
    words = {}
    in_window = {}
    for entry in entries:
        if entry["date"] > today:
            raise ValueError("future")
        slot = words.get(entry["word"])
        if slot is None:
            words[entry["word"]] = {
                "first": entry["date"],
                "place": entry["place"],
                "times": 1,
                "clear": 1 if entry["clear"] else 0,
            }
        else:
            if entry["date"] < slot["first"]:
                slot["first"] = entry["date"]
                slot["place"] = entry["place"]
            slot["times"] += 1
            if entry["clear"]:
                slot["clear"] += 1
        if start <= entry["date"] <= today:
            in_window[entry["word"]] = in_window.get(entry["word"], 0) + 1
    new_words = []
    again = []
    quiet = []
    never_clear = []
    for word in sorted(words):
        slot = words[word]
        if slot["clear"] == 0:
            never_clear.append(word)
        if in_window.get(word, 0) == 0:
            quiet.append(word)
        elif slot["first"] >= start:
            new_words.append(word)
        else:
            again.append(word)
    return {
        "today": today,
        "start": start,
        "entries": len(entries),
        "words": words,
        "new_words": new_words,
        "again": again,
        "quiet": quiet,
        "never_clear": never_clear,
    }


def render(summary):
    lines = [
        f"today: {summary['today'].isoformat()}",
        f"window: {summary['start'].isoformat()} .. {summary['today'].isoformat()}",
        f"words: {len(summary['words'])}",
        f"entries: {summary['entries']}",
        "first heard",
    ]
    for word in sorted(summary["words"]):
        slot = summary["words"][word]
        unit = "time" if slot["times"] == 1 else "times"
        lines.append(
            f"- {word}: {slot['first'].isoformat()} {slot['place']}, "
            f"{slot['times']} {unit}, clear {slot['clear']}"
        )
    lines.append("new in window")
    lines.extend(f"- {word}" for word in summary["new_words"])
    if not summary["new_words"]:
        lines.append("- none")
    lines.append("heard again")
    lines.extend(f"- {word}" for word in summary["again"])
    if not summary["again"]:
        lines.append("- none")
    lines.append("not in window")
    lines.extend(f"- {word}" for word in summary["quiet"])
    if not summary["quiet"]:
        lines.append("- none")
    lines.append("never marked clear")
    lines.extend(f"- {word}" for word in summary["never_clear"])
    if not summary["never_clear"]:
        lines.append("- none")
    return "\n".join(lines) + "\n"


def main(argv):
    path = str(Path(__file__).with_name("sample_words.json"))
    today = "2026-12-16"
    args = argv[1:]
    if args and not args[0].startswith("--"):
        path = args[0]
        args = args[1:]
    if "--today" in args:
        today = args[args.index("--today") + 1]
    sys.stdout.write(render(summarize(load_entries(path), today)))


if __name__ == "__main__":
    main(sys.argv)
