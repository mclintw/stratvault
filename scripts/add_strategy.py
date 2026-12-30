#!/usr/bin/env python3
"""
StratVault Directory Ingestion Helper
Validates and upserts a strategy JSON object into src/data/strategies.json.

Usage:
  python3 scripts/add_strategy.py path/to/new_strategy.json
"""

import json
import sys
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "strategies.json"

REQUIRED_FIELDS = {
    "slug",
    "name",
    "shortName",
    "tagline",
    "summary",
    "category",
    "assetClass",
    "tickers",
    "frequency",
    "difficulty",
    "upvotes",
    "authorOrSource",
    "metrics",
    "equityCurve",
    "entryRules",
    "exitRules",
    "positionSizing",
    "whenItWorks",
    "whenItFails",
    "pythonCode",
    "pineScript",
    "tags",
}

VALID_CATEGORIES = {
    "momentum",
    "mean-reversion",
    "asset-allocation",
    "trend-following",
    "factor-investing",
    "volatility-event",
}


def validate(item: dict) -> None:
    missing = REQUIRED_FIELDS - set(item.keys())
    if missing:
        raise ValueError(f"Missing required fields: {sorted(missing)}")
    if item["category"] not in VALID_CATEGORIES:
        raise ValueError(f"Invalid category '{item['category']}'. Must be one of {sorted(VALID_CATEGORIES)}")
    if not isinstance(item["equityCurve"], list) or len(item["equityCurve"]) < 4:
        raise ValueError("equityCurve must be a list of at least 4 numeric points")


def main() -> None:
    if len(sys.argv) != 2:
        print("Usage: python3 scripts/add_strategy.py <strategy.json>")
        sys.exit(1)

    incoming = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    items = incoming if isinstance(incoming, list) else [incoming]

    existing = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    by_slug = {s["slug"]: idx for idx, s in enumerate(existing)}

    added, updated = 0, 0
    for item in items:
        validate(item)
        slug = item["slug"]
        if slug in by_slug:
            existing[by_slug[slug]] = item
            updated += 1
        else:
            existing.append(item)
            by_slug[slug] = len(existing) - 1
            added += 1

    DATA_PATH.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Done: {added} added, {updated} updated. Total strategies: {len(existing)}")


if __name__ == "__main__":
    main()
