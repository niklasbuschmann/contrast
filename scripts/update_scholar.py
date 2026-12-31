#!/usr/bin/env python3
"""Refresh _data/scholar.json from the public Google Scholar profile page.

Google has no official API and sometimes blocks automated visits. When that
happens the last good numbers are kept. The script only fails (so GitHub sends
an email) once the numbers are more than 30 days old.
"""
import datetime
import json
import pathlib
import re
import sys
import urllib.request

URL = "https://scholar.google.com/citations?user=Cd2fxdoAAAAJ&hl=en"
NAME = "Mohamed Hosni"
FILE = pathlib.Path(__file__).resolve().parent.parent / "_data" / "scholar.json"


def parse(page):
    """Return the all-time citations, h-index and i10-index."""
    name = re.search(r'id="gsc_prf_in">([^<]+)<', page)
    cells = re.findall(r'class="gsc_rsb_std">(\d+)<', page)
    # The table has 3 rows (citations, h, i10) of 2 columns (all time, recent).
    if not name or name.group(1).strip() != NAME or len(cells) != 6:
        raise ValueError("this is not the expected profile page")
    return {"citations": int(cells[0]), "h_index": int(cells[2]), "i10_index": int(cells[4])}


def fetch():
    request = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0 (compatible; profile-citation-check)"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8", "replace")


def main():
    old = json.loads(FILE.read_text(encoding="utf-8"))
    today = datetime.date.today()
    age = (today - datetime.date.fromisoformat(old["updated"])).days
    try:
        new = parse(fetch())
        if new["citations"] < old["citations"] * 0.8:
            raise ValueError(f"citations fell from {old['citations']} to {new['citations']}")
    except (OSError, ValueError) as error:
        print(f"::warning::Kept the numbers from {old['updated']}: {error}")
        return 1 if age > 30 else 0

    changed = any(new[key] != old[key] for key in new)
    if changed or age >= 7:  # refresh the date weekly even if nothing changed
        FILE.write_text(json.dumps({**new, "updated": today.isoformat()}, indent=2) + "\n", encoding="utf-8")
    print("changed" if changed else "no change", new)
    return 0


if __name__ == "__main__":
    sys.exit(main())
