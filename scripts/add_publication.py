#!/usr/bin/env python3
"""Add a paper to _data/publications.yml from its DOI.

    python3 scripts/add_publication.py 10.1016/j.bspc.2026.110021 --rank "JCR Q1" --impact 4.9 --impact-year 2025

Title, authors, venue, year, volume and pages come from the DOI record.
On GitHub, the "Add a publication" workflow runs this script for you.
"""
import argparse
import html
import json
import os
import pathlib
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

FILE = pathlib.Path(__file__).resolve().parent.parent / "_data" / "publications.yml"
OWNER = "Hosni"
RANKS = ["none", *(f"{index} Q{n}" for index in ("JCR", "SJR") for n in range(1, 5)),
         "CORE A*", "CORE A", "CORE B", "CORE C", "Web of Science"]


def fail(message):
    sys.exit(("::error::" if os.environ.get("GITHUB_ACTIONS") else "") + message)


def get_json(url, accept="application/json"):
    request = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": "academic-site-publications"})
    for wait in (5, 15, None):
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return None
            if error.code != 429 or wait is None:
                fail(f"The DOI service answered with error {error.code}. Try again later.")
            time.sleep(wait)  # too many requests: wait and retry
        except (OSError, ValueError) as error:
            fail(f"Could not read the DOI record ({error}). Try again later.")


def fetch(doi):
    """Crossref has the fullest records; doi.org also covers DOIs registered elsewhere."""
    path = urllib.parse.quote(doi, safe="/")
    found = get_json("https://api.crossref.org/works/" + path)
    record = found["message"] if found else get_json("https://doi.org/" + path, "application/vnd.citationstyles.csl+json")
    if not record:
        fail(f"DOI not found: {doi}. Check it for typing mistakes.")
    return record


def clean(value):
    """First item of a list, without HTML tags, entities or extra spaces."""
    if isinstance(value, list):
        value = value[0] if value else ""
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", "", str(value or "")))).strip()


def author(person, known=()):
    """Return "Surname, I." and reuse the spelling already on the site when the person is known."""
    family = clean(person.get("family") or person.get("literal") or person.get("name"))
    given = clean(person.get("given"))
    if family.isupper():
        family = family.title()
    initials = " ".join("-".join(part[0].upper() + "." for part in word.split("-") if part)
                        for word in given.replace(".", ". ").split())
    for name in known:
        surname, _, letters = name.partition(", ")
        if given and slug(surname) == slug(family) and slug(letters)[:1] == slug(initials)[:1]:
            return name
        # Some records give the whole name in one piece: "Hosni Mohamed"
        whole, last = slug(family), slug(surname)
        if not given and whole != last and (whole.startswith(last + slug(letters)[:1]) or
                                            whole.endswith(last) and whole[:1] == slug(letters)[:1]):
            return name
    return f"{family}, {initials}" if initials else family


def dates(start, end):
    """(2025, 7, 9), (2025, 7, 10) -> 9–10 July 2025"""
    if len(start) < 3 or len(end) < 3:
        return ""
    months = "January February March April May June July August September October November December".split()
    (y1, m1, d1), (y2, m2, d2) = start, end
    last = f"{d2} {months[m2 - 1]} {y2}"
    if (y1, m1, d1) == (y2, m2, d2):
        return last
    if (y1, m1) == (y2, m2):
        return f"{d1}–{last}"
    return f"{d1} {months[m1 - 1]}{'' if y1 == y2 else f' {y1}'} – {last}"


def conference(record):
    """Return the conference name and "City, Country, dates" as far as the record has them."""
    facts = {item.get("name"): clean(item.get("value")) for item in record.get("assertion", [])}
    if facts.get("conference_name"):  # Springer
        name, short, year = (facts.get("conference_" + key, "") for key in ("name", "acronym", "year"))
        short = re.sub(r"\W*\d+$", "", short)  # "WorldCIST'19" -> "WorldCIST"
        start, end = facts.get("conference_start_date", ""), facts.get("conference_end_date", "")
        same = start.split()[1:] == end.split()[1:] and start != end
        when = f"{start.split()[0]}–{end}" if same else " – ".join(dict.fromkeys(filter(None, (start, end))))
        place = [facts.get("conference_city"), facts.get("conference_country"), when]
        return name + (f" ({short} {year})" if short else ""), ", ".join(filter(None, place))
    event = record.get("event") or {}
    if isinstance(event, str):
        return clean(event), ""
    start, end = (((event.get(key) or {}).get("date-parts") or [[]])[0] for key in ("start", "end"))
    name = clean(event.get("name"))
    year = re.match(r"(20\d\d) ", name)
    if year:  # "2025 8th Conference on X (XYZ)" -> "8th Conference on X (XYZ 2025)"
        name = re.sub(r"\(([A-Za-z0-9]+)\)$", rf"(\1 {year.group(1)})", name[5:])
    return name, ", ".join(filter(None, [re.sub(r", -+ ?Select.*", "", clean(event.get("location"))), dates(start, end)]))


def year_of(record):
    for key in ("published-print", "issued", "published-online"):
        parts = (record.get(key) or {}).get("date-parts") or [[None]]
        if parts[0] and parts[0][0]:
            return int(parts[0][0])
    fail("The DOI record has no year.")


def slug(text):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower())


def build(record, doi, options, existing_ids=(), known=()):
    title = clean(record.get("title"))
    authors = [author(person, known) for person in record.get("author", [])]
    if not title or not authors:
        fail("The DOI record has no title or no authors.")
    if not any(name.startswith(OWNER + ",") for name in authors):
        fail(f"{OWNER} is not among the authors of \"{title}\" ({'; '.join(authors)}). Is this the right DOI?")

    containers = record.get("container-title") or []
    containers = [clean(name) for name in ([containers] if isinstance(containers, str) else containers)]
    is_journal = record.get("type") in ("journal-article", "article-journal")
    year = year_of(record)
    entry = {"type": "journal" if is_journal else "conference", "year": year, "title": title, "authors": authors}
    if is_journal:
        entry["venue"] = containers[0] if containers else ""
    else:
        name, event = conference(record)
        entry["venue"] = options.conference or name or (containers[-1] if containers else "")
        entry["event"] = options.place or event
        if len(containers) > 1:
            entry["series"] = containers[0]
    if not entry["venue"]:
        fail("The DOI record has no journal or conference name.")
    entry["volume"] = clean(record.get("volume"))
    entry["number"] = clean(record.get("issue"))
    pages = re.sub(r"\s*[-–]+\s*", "–", clean(record.get("page")))
    article = clean(record.get("article-number"))
    if pages and "–" not in pages and article in ("", pages):
        article, pages = pages, ""  # a single "page" is an article number
    entry["pages"], entry["article"] = pages, "" if pages else article
    if not is_journal:
        entry["publisher"] = re.sub(r"^(Springer|IEEE|ACM)\b.*", r"\1", clean(record.get("publisher")))
        entry["publisher"] = re.sub(r"^SCITEPRESS.*", "SciTePress", entry["publisher"])
    entry["issn" if is_journal else "isbn"] = clean(record.get("ISSN" if is_journal else "ISBN"))
    entry["doi"] = doi
    if options.rank == "Web of Science":
        entry["index"] = "WoS"
    elif options.rank != "none":
        entry["index"], entry["rank"] = options.rank.split()
    entry["impact"], entry["impact_year"] = options.impact, options.impact_year

    word = next((w for w in map(slug, title.split()) if len(w) > 4), "paper")
    base = identifier = f"{slug(authors[0].split(',')[0])}{year}{word}"
    count = 2
    while identifier in existing_ids:
        identifier, count = f"{base}{count}", count + 1
    return {"id": identifier, **{key: value for key, value in entry.items() if value}}


def to_yaml(entry):
    """JSON strings and lists are valid YAML, so nothing in a title can break the file."""
    plain = ("id", "type", "index", "rank")
    lines = [f"{key}: {value if key in plain else json.dumps(value, ensure_ascii=False)}" for key, value in entry.items()]
    return "- " + "\n  ".join(lines) + "\n\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("doi")
    parser.add_argument("--rank", default="none", choices=RANKS)
    parser.add_argument("--impact", default="", help="impact factor")
    parser.add_argument("--impact-year", default="", help="JCR edition")
    parser.add_argument("--conference", default="", help="conference name, if the DOI record has a poor one")
    parser.add_argument("--place", default="", help='for example "Safi, Morocco, 9–10 July 2025"')
    options = parser.parse_args()
    for key, value in vars(options).items():
        setattr(options, key, value.strip())

    doi = re.sub(r"^(https?://(dx\.)?doi\.org/|doi:\s*)", "", options.doi, flags=re.I)
    if not re.fullmatch(r"10\.\d{4,9}/\S+", doi):
        fail(f"This does not look like a DOI: {options.doi}")
    if options.impact and not re.fullmatch(r"\d+(\.\d+)?", options.impact.replace(",", ".")):
        fail(f"The impact factor should be a number such as 4.9, not {options.impact}.")
    options.impact = options.impact.replace(",", ".")
    if bool(options.impact) != bool(options.impact_year):
        fail("Give both the impact factor and its JCR year, or neither.")
    if options.impact_year:
        if not re.fullmatch(r"20\d\d", options.impact_year):
            fail(f"The JCR year should look like 2025, not {options.impact_year}.")
        options.impact_year = int(options.impact_year)

    text = FILE.read_text(encoding="utf-8")
    if f'doi: "{doi.lower()}"' in text.lower():
        fail(f"{doi} is already on the site.")
    known = sorted({name for line in re.findall(r"^  authors: (\[.*\])$", text, flags=re.M) for name in json.loads(line)})
    entry = build(fetch(doi), doi, options, re.findall(r"^- id: (\S+)", text, flags=re.M), known)

    heading = "Journals" if entry["type"] == "journal" else "Conferences"
    match = re.search(rf"^# -+ {heading}\n\n", text, flags=re.M)
    if not match:
        fail(f'The line "# ---- {heading}" is missing from {FILE.name}.')
    block = to_yaml(entry)
    FILE.write_text(text[:match.end()] + block + text[match.end():], encoding="utf-8")
    print("Added:\n\n" + block)


if __name__ == "__main__":
    main()
