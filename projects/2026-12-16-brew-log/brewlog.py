"""Summarize a fictional pour-over log.

The 120–210 second window is this script's own mark, not a brewing rule.
"""

import csv
import sys
from datetime import datetime
from pathlib import Path

COLUMNS = ["date", "bean", "dose_g", "water_g", "total_s", "score"]
SHORT_S = 120
LONG_S = 210


def load_rows(path):
    rows = []
    with Path(path).open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        if reader.fieldnames != COLUMNS:
            raise ValueError("columns must be " + ",".join(COLUMNS))
        for raw in reader:
            try:
                datetime.strptime(raw["date"].strip(), "%Y-%m-%d")
            except (TypeError, ValueError):
                raise ValueError("date") from None
            bean = raw["bean"].strip()
            if not bean or len(bean) > 32:
                raise ValueError("bean")
            try:
                dose = int(raw["dose_g"])
                water = int(raw["water_g"])
                total_s = int(raw["total_s"])
                score = int(raw["score"])
            except (TypeError, ValueError):
                raise ValueError("number") from None
            if dose < 1 or water < dose or total_s < 1 or score < 1 or score > 5:
                raise ValueError("number")
            rows.append({
                "date": raw["date"].strip(),
                "bean": bean,
                "dose_g": dose,
                "water_g": water,
                "total_s": total_s,
                "score": score,
                "ratio": water / dose,
            })
    if not rows:
        raise ValueError("no rows")
    return rows


def analyze(rows):
    beans = {}
    outside = []
    best = None
    for row in rows:
        slot = beans.setdefault(row["bean"], {"count": 0, "score": 0, "ratio": 0.0})
        slot["count"] += 1
        slot["score"] += row["score"]
        slot["ratio"] += row["ratio"]
        if row["total_s"] < SHORT_S or row["total_s"] > LONG_S:
            outside.append({
                "date": row["date"],
                "bean": row["bean"],
                "total_s": row["total_s"],
                "mark": "short" if row["total_s"] < SHORT_S else "long",
            })
        if best is None or row["score"] > best["score"] or (
            row["score"] == best["score"] and row["date"] < best["date"]
        ):
            best = row
    by_bean = []
    for name in sorted(beans):
        slot = beans[name]
        by_bean.append({
            "bean": name,
            "count": slot["count"],
            "avg_score": slot["score"] / slot["count"],
            "avg_ratio": slot["ratio"] / slot["count"],
        })
    return {"rows": len(rows), "by_bean": by_bean, "outside": outside, "best": best}


def render(summary):
    lines = [f"rows: {summary['rows']}", "by bean"]
    for bean in summary["by_bean"]:
        lines.append(
            f"- {bean['bean']}: n={bean['count']} "
            f"avg_score={bean['avg_score']:.1f} avg_ratio={bean['avg_ratio']:.2f}"
        )
    lines.append("outside 120–210s")
    if not summary["outside"]:
        lines.append("- none")
    for row in summary["outside"]:
        lines.append(f"- {row['date']} {row['bean']} {row['total_s']}s {row['mark']}")
    best = summary["best"]
    lines.append(
        f"best: {best['date']} {best['bean']} score {best['score']} "
        f"({best['dose_g']}g / {best['water_g']}g)"
    )
    return "\n".join(lines) + "\n"


def main(argv):
    path = argv[1] if len(argv) > 1 else str(Path(__file__).with_name("sample_brews.csv"))
    sys.stdout.write(render(analyze(load_rows(path))))


if __name__ == "__main__":
    main(sys.argv)
