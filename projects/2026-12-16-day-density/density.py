"""Mark busy minutes and gaps in a fictional day plan.

A day is called full when non-rest minutes reach 300. That cutoff belongs to this script.
"""

import json
import sys
from datetime import datetime
from pathlib import Path

KINDS = {"move", "see", "eat", "rest"}
BUSY_MINUTES = 300


def parse_hm(text):
    if not isinstance(text, str) or len(text) != 5 or text[2] != ":":
        raise ValueError("time")
    hour, minute = text.split(":")
    if not (hour.isdigit() and minute.isdigit()):
        raise ValueError("time")
    h = int(hour)
    m = int(minute)
    if h > 23 or m > 59:
        raise ValueError("time")
    return h * 60 + m


def hm(minutes):
    return f"{minutes // 60:02d}:{minutes % 60:02d}"


def day_report(day):
    try:
        datetime.strptime(day["date"], "%Y-%m-%d")
    except (TypeError, ValueError, KeyError):
        raise ValueError("date") from None
    raw_blocks = day.get("blocks")
    if not isinstance(raw_blocks, list) or not raw_blocks:
        raise ValueError("blocks")
    blocks = []
    for raw in raw_blocks:
        start = parse_hm(raw.get("start"))
        end = parse_hm(raw.get("end"))
        if end <= start:
            raise ValueError("order")
        kind = raw.get("kind")
        if kind not in KINDS:
            raise ValueError("kind")
        title = str(raw.get("title", "")).strip()
        if not title or len(title) > 40:
            raise ValueError("title")
        blocks.append({"start": start, "end": end, "kind": kind, "title": title})
    blocks.sort(key=lambda block: (block["start"], block["end"]))
    for prev, nxt in zip(blocks, blocks[1:]):
        if nxt["start"] < prev["end"]:
            raise ValueError("overlap")
    busy = sum(block["end"] - block["start"] for block in blocks if block["kind"] != "rest")
    rest = sum(block["end"] - block["start"] for block in blocks if block["kind"] == "rest")
    gaps = []
    for prev, nxt in zip(blocks, blocks[1:]):
        gap = nxt["start"] - prev["end"]
        if gap > 0:
            gaps.append({"from": prev["end"], "to": nxt["start"], "minutes": gap})
    return {
        "date": day["date"],
        "busy": busy,
        "rest": rest,
        "gaps": gaps,
        "longest_gap": max((gap["minutes"] for gap in gaps), default=0),
        "has_rest": rest > 0,
        "full": busy >= BUSY_MINUTES,
        "blocks": blocks,
    }


def load_trip(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    title = str(data.get("trip", "")).strip()
    if not title or len(title) > 40:
        raise ValueError("trip")
    days = data.get("days")
    if not isinstance(days, list) or not days:
        raise ValueError("days")
    return {"trip": title, "days": [day_report(day) for day in days]}


def meter(minutes):
    blocks = "█" * (minutes // 30)
    if blocks:
        return f"{blocks} {minutes}m"
    return f"{minutes}m"


def render(report):
    lines = [report["trip"]]
    for day in report["days"]:
        flags = []
        if day["full"]:
            flags.append("full")
        if not day["has_rest"]:
            flags.append("no-rest")
        suffix = (" " + ",".join(flags)) if flags else ""
        lines.append(f"{day['date']}{suffix}")
        lines.append(f"  busy {meter(day['busy'])}")
        lines.append(f"  rest {meter(day['rest'])}")
        if day["gaps"]:
            for gap in day["gaps"]:
                lines.append(f"  gap {hm(gap['from'])}-{hm(gap['to'])} {gap['minutes']}m")
        else:
            lines.append("  gap none")
        lines.append(f"  longest gap {day['longest_gap']}m")
    return "\n".join(lines) + "\n"


def main(argv):
    path = argv[1] if len(argv) > 1 else str(Path(__file__).with_name("sample_days.json"))
    sys.stdout.write(render(load_trip(path)))


if __name__ == "__main__":
    main(sys.argv)
