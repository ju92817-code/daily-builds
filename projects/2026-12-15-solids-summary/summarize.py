"""Summarize a fictional baby food log. Not medical advice."""

import json
import sys
from pathlib import Path

ALLERGENS = {
    "egg": "egg",
    "yogurt": "milk",
    "peanut butter": "peanut",
    "tofu": "soy",
    "salmon": "fish",
    "wheat bread": "wheat",
    "bread": "wheat",
    "sesame": "sesame",
}
TRACKED = ["milk", "egg", "peanut", "wheat", "soy", "fish", "sesame"]
NOTED = {"refused", "rash", "gag"}


def load_meals(path):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    meals = data.get("meals", [])
    cleaned = []
    for meal in meals:
        food = str(meal["food"]).strip()
        reaction = str(meal["reaction"]).strip().lower()
        date = str(meal["date"]).strip()
        if not food or not date:
            raise ValueError("each meal needs a date and a food")
        cleaned.append({"date": date, "food": food, "reaction": reaction})
    cleaned.sort(key=lambda meal: (meal["date"], meal["food"]))
    return cleaned


def allergen_for(food):
    return ALLERGENS.get(food.casefold())


def summarize(meals):
    first = {}
    reactions = []
    groups = {name: [] for name in TRACKED}
    for meal in meals:
        key = meal["food"].casefold()
        if key not in first:
            first[key] = meal
        if meal["reaction"] in NOTED:
            reactions.append(meal)
        group = allergen_for(meal["food"])
        if group and meal["date"] not in groups[group]:
            groups[group].append(meal["date"])
    return {"first": first, "reactions": reactions, "groups": groups}


def render(meals):
    summary = summarize(meals)
    lines = [
        "fictional sample — not medical advice",
        f"meals: {len(meals)}",
        f"foods: {len(summary['first'])}",
        "",
        "first tastes",
    ]
    for meal in summary["first"].values():
        lines.append(f"- {meal['date']} {meal['food']}")
    lines.append("")
    lines.append("logged reactions (not a diagnosis)")
    if summary["reactions"]:
        for meal in summary["reactions"]:
            lines.append(f"- {meal['date']} {meal['food']}: {meal['reaction']}")
    else:
        lines.append("- none")
    lines.append("")
    lines.append("allergen names seen")
    for name in TRACKED:
        dates = summary["groups"][name]
        if dates:
            lines.append(f"- {name}: {', '.join(dates)}")
        else:
            lines.append(f"- {name}: not in this log")
    return "\n".join(lines) + "\n"


def main(argv):
    path = argv[1] if len(argv) > 1 else str(Path(__file__).with_name("sample_meals.json"))
    sys.stdout.write(render(load_meals(path)))


if __name__ == "__main__":
    main(sys.argv)
