"""Roll a fictional trip expense CSV into totals. Amounts are made-up KRW."""

import csv
import json
import sys
from pathlib import Path


def load_rows(path):
    rows = []
    with Path(path).open(encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        expected = ["date", "place", "category", "amount_krw", "note"]
        if reader.fieldnames != expected:
            raise ValueError("columns must be " + ",".join(expected))
        for raw in reader:
            amount = int(raw["amount_krw"])
            if amount < 0:
                raise ValueError("negative amount")
            rows.append({
                "date": raw["date"].strip(),
                "place": raw["place"].strip(),
                "category": raw["category"].strip(),
                "amount_krw": amount,
                "note": raw["note"].strip(),
            })
    if not rows:
        raise ValueError("no rows")
    return rows


def rollup(rows):
    by_category = {}
    by_day = {}
    largest = rows[0]
    for row in rows:
        by_category[row["category"]] = by_category.get(row["category"], 0) + row["amount_krw"]
        by_day[row["date"]] = by_day.get(row["date"], 0) + row["amount_krw"]
        if row["amount_krw"] > largest["amount_krw"]:
            largest = row
    return {
        "currency": "KRW",
        "total": sum(row["amount_krw"] for row in rows),
        "by_category": dict(sorted(by_category.items())),
        "by_day": dict(sorted(by_day.items())),
        "largest": largest,
        "rows": len(rows),
    }


def render(summary):
    lines = [
        f"total: {summary['total']} {summary['currency']}",
        f"rows: {summary['rows']}",
        "by category",
    ]
    for name, amount in summary["by_category"].items():
        lines.append(f"- {name}: {amount}")
    lines.append("by day")
    for day, amount in summary["by_day"].items():
        lines.append(f"- {day}: {amount}")
    big = summary["largest"]
    lines.append(
        f"largest: {big['date']} {big['category']} {big['amount_krw']} ({big['note']})"
    )
    return "\n".join(lines) + "\n"


def main(argv):
    if len(argv) < 2:
        path = str(Path(__file__).with_name("sample_expenses.csv"))
        out = None
    else:
        path = argv[1]
        out = None
        if "--out" in argv:
            out = argv[argv.index("--out") + 1]
    summary = rollup(load_rows(path))
    sys.stdout.write(render(summary))
    if out:
        Path(out).write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main(sys.argv)
