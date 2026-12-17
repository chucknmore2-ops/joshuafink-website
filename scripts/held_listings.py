"""Hold-list matcher for scripts/gbp_post.py.

The rules match lib/held-listings.mjs. A line in config/held-listings.txt
is a case-insensitive address fragment. Delete the line to release the home.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


def normalize_held_text(value) -> str:
    spaced = re.sub(r"[-_/]+", " ", str(value or ""))
    return re.sub(r"\s+", " ", spaced).strip().lower()


def parse_held_needles(text: str) -> list[str]:
    needles: list[str] = []
    for raw in str(text).splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        needle = re.sub(r"\s+#.*$", "", line).strip()
        if len(needle) < 5 or not re.search(r"\d", needle):
            continue
        needles.append(needle)
    return needles


def hold_file() -> Path:
    return Path(__file__).resolve().parents[1] / "config" / "held-listings.txt"


def load_held_needles() -> list[str] | None:
    path = hold_file()
    try:
        return parse_held_needles(path.read_text(encoding="utf-8"))
    except OSError:
        return None


def text_is_held(text: str, needles: list[str]) -> bool:
    hay = normalize_held_text(text)
    if not hay:
        return False
    return any(normalize_held_text(needle) in hay for needle in needles)


if __name__ == "__main__":
    payload = json.load(sys.stdin)
    needles = parse_held_needles(payload["text"])
    json.dump(
        {
            "needles": needles,
            "held": [text_is_held(address, needles) for address in payload["addresses"]],
        },
        sys.stdout,
    )
