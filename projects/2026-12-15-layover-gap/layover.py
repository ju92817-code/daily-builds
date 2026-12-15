"""Flag short connections in a fictional itinerary. Times include a numeric offset."""

import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

STAMP = re.compile(r"^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})([+-])(\d{2}):(\d{2})$")


def parse_stamp(text):
    match = STAMP.match(text)
    if not match:
        raise ValueError("bad timestamp: " + text)
    date, hour, minute, sign, off_h, off_m = match.groups()
    year, month, day = (int(part) for part in date.split("-"))
    offset = timedelta(hours=int(off_h), minutes=int(off_m))
    if sign == "-":
        offset = -offset
    local = datetime(year, month, day, int(hour), int(minute), tzinfo=timezone(offset))
    return local, date


def load_trip(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    legs = []
    for leg in data["legs"]:
        dep, dep_date = parse_stamp(leg["dep"])
        arr, arr_date = parse_stamp(leg["arr"])
        if arr <= dep:
            raise ValueError("arrival is not after departure")
        legs.append({
            "from": leg["from"],
            "to": leg["to"],
            "dep": dep,
            "arr": arr,
            "dep_date": dep_date,
            "arr_date": arr_date,
        })
    return data.get("trip_name", "trip"), legs


def connections(legs, threshold):
    found = []
    for left, right in zip(legs, legs[1:]):
        minutes = int((right["dep"] - left["arr"]).total_seconds() // 60)
        overnight = left["arr_date"] != right["dep_date"]
        if minutes < 0:
            kind = "overlap"
        elif overnight:
            kind = "overnight"
        elif minutes < threshold:
            kind = "short"
        else:
            kind = "ok"
        found.append({
            "from": left["to"],
            "minutes": minutes,
            "kind": kind,
            "arr": left["arr"],
            "dep": right["dep"],
        })
    return found


def render(name, legs, gaps, threshold):
    lines = [f"trip: {name}", f"threshold: {threshold} min", "legs"]
    for leg in legs:
        lines.append(f"- {leg['from']} -> {leg['to']} {leg['dep'].isoformat(timespec='minutes')}")
    lines.append("connections")
    for gap in gaps:
        lines.append(f"- {gap['from']}: {gap['minutes']} min ({gap['kind']})")
    return "\n".join(lines) + "\n"


def main(argv):
    path = str(Path(__file__).with_name("sample_trip.json"))
    threshold = 75
    args = argv[1:]
    if args and not args[0].startswith("--"):
        path = args[0]
        args = args[1:]
    if "--threshold" in args:
        threshold = int(args[args.index("--threshold") + 1])
    name, legs = load_trip(path)
    sys.stdout.write(render(name, legs, connections(legs, threshold), threshold))


if __name__ == "__main__":
    main(sys.argv)
