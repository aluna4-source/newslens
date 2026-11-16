"""
Daily Immigration News: the archive of plain-language news summaries.

Each day ("edition") has a folder content/news/<YYYY-MM-DD>/ with up to five story
files and an edition.json. Rules are in content/news/NEWS_GUIDE.md.

The website shows ONLY stories whose review status is "verified". Drafts and
stories awaiting review are counted (so the page can say so) but never shown.
"""

from __future__ import annotations

import json
import re
from datetime import date
from pathlib import Path

from explanations import LANGS, REVIEW_STATUSES, is_official

DAILY_TARGET = 5
FRESH_DAYS = 7  # a story's source must be published within 7 days up to the edition date
EVENT_KINDS = {"proposal", "regulation", "enacted_law", "congressional_action", "court_ruling",
               "executive_action", "agency_announcement", "other"}
SOURCE_KINDS = {"official", "court", "reporting"}
STORY_TEXT = ("headline", "what_happened", "why_it_matters", "who_affected", "background", "status_note")
EDITION_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
COURT_HOSTS = ("uscourts.gov", "supremecourt.gov", "courtlistener.com")


def _bilingual(value) -> bool:
    return isinstance(value, dict) and all(isinstance(value.get(l), str) and value[l].strip() for l in LANGS)


def numbers_in(text: str) -> set[str]:
    """The numbers in a text, compared loosely: separators are removed ("1,060" and
    "1.060" -> "1060") and so are trailing zeros, because English "$69.5 billion" is
    correctly written in Spanish as "69.500 millones" (695 vs 69500 -> both "695")."""
    text = re.sub(r"(?<=\d)[,.](?=\d)", "", text or "")
    return {n.rstrip("0") or "0" for n in re.findall(r"\d+", text)}


def spanish_mismatches(item: dict, fields=STORY_TEXT) -> list[str]:
    """Fields whose English and Spanish versions don't contain the same numbers
    (dates, amounts, counts), or where the Spanish is just a copy of the English."""
    problems = []
    for field in fields:
        value = item.get(field)
        if not _bilingual(value):
            continue
        en, es = value["en"].strip(), value["es"].strip()
        if numbers_in(en) != numbers_in(es):
            problems.append(f"{field}: numbers differ (EN {sorted(numbers_in(en))} vs ES {sorted(numbers_in(es))})")
        if en == es and len(en.split()) > 3:
            problems.append(f"{field}: Spanish is identical to English")
    return problems


def _is_court(url: str) -> bool:
    return any(h in (url or "") for h in COURT_HOSTS)


def check_story(item: dict, edition: str | None = None, slug: str | None = None) -> list[str]:
    """Every problem with one story. An empty list means it may be published (if verified)."""
    p = []
    sid = item.get("id", "?")
    if edition and item.get("edition") != edition:
        p.append(f"{sid}: edition must be {edition}")
    if edition and slug and sid != f"{edition}-{slug}":
        p.append(f"{sid}: id must be '{edition}-{slug}'")
    if item.get("event_kind") not in EVENT_KINDS:
        p.append(f"{sid}: event_kind must be one of {sorted(EVENT_KINDS)}")
    for field in STORY_TEXT:
        if not _bilingual(item.get(field)):
            p.append(f"{sid}: {field} needs English and Spanish text")
    if _bilingual(item.get("headline")) and len(item["headline"]["en"]) > 140:
        p.append(f"{sid}: headline is too long")
    p += [f"{sid}: {m}" for m in spanish_mismatches(item)]

    primary = item.get("primary_source") or {}
    url = primary.get("url", "")
    if not url.startswith("https://"):
        p.append(f"{sid}: primary_source needs an https url")
    if not (is_official(url) or _is_court(url)):
        p.append(f"{sid}: the primary source must be official (.gov) or a court record")
    published = primary.get("published") or ""
    if not EDITION_DATE.match(published):
        p.append(f"{sid}: primary_source.published must be a date (YYYY-MM-DD)")
    elif EDITION_DATE.match(item.get("edition") or ""):
        age = (date.fromisoformat(item["edition"]) - date.fromisoformat(published)).days
        if age < 0:
            p.append(f"{sid}: published after the edition date")
        elif age >= FRESH_DAYS:
            p.append(f"{sid}: not recent ({age} days before the edition; limit {FRESH_DAYS - 1})")

    sources = item.get("sources") or []
    if not sources:
        p.append(f"{sid}: no sources")
    for s in sources:
        if not str(s.get("url", "")).startswith("https://"):
            p.append(f"{sid}: every source needs an https link")
        if s.get("kind") not in SOURCE_KINDS:
            p.append(f"{sid}: source kind must be official, court, or reporting")
        if not s.get("supports") or not s.get("accessed"):
            p.append(f"{sid}: every source needs 'supports' and 'accessed'")
        if s.get("kind") == "reporting" and is_official(s.get("url", "")):
            p.append(f"{sid}: a .gov source can't be labeled 'reporting'")
    if url and url not in [s.get("url") for s in sources]:
        p.append(f"{sid}: primary_source.url must also be listed in sources")
    if not item.get("dedupe_key"):
        p.append(f"{sid}: needs a dedupe_key")

    review = item.get("review") or {}
    if review.get("status") not in REVIEW_STATUSES:
        p.append(f"{sid}: review.status must be one of {sorted(REVIEW_STATUSES)}")
    if review.get("status") == "verified" and not (review.get("checked_by") and review.get("checked_on")):
        p.append(f"{sid}: a verified story needs checked_by and checked_on")
    if review.get("status") == "verified" and review.get("checked_by") == review.get("written_by"):
        p.append(f"{sid}: the checker must be different from the writer")
    return p


def check_edition(meta: dict, day: str) -> list[str]:
    p = []
    if meta.get("date") != day:
        p.append(f"edition {day}: edition.json date must be {day}")
    if meta.get("note") is not None and not _bilingual(meta.get("note")):
        p.append(f"edition {day}: note must be null or bilingual")
    return p


def load_archive(base: Path) -> tuple[list[dict], list[str]]:
    """Returns (editions newest first, problems). Invalid stories are left out and reported.
    Each edition: {date, target, note, considered, stories (all valid), verified (valid + verified)}."""
    base = Path(base)
    editions, problems, seen = [], [], {}
    days = sorted((d for d in base.iterdir() if d.is_dir() and EDITION_DATE.match(d.name)), reverse=True) if base.exists() else []
    for folder in reversed(days):  # oldest first, so a later copy of a story is the duplicate
        day = folder.name
        meta_path = folder / "edition.json"
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8")) if meta_path.exists() else {"date": day}
        except json.JSONDecodeError as error:
            problems.append(f"edition {day}: edition.json is not valid JSON ({error})")
            meta = {"date": day}
        problems += check_edition(meta, day)
        stories = []
        for path in sorted(folder.glob("*.json")):
            if path.name == "edition.json":
                continue
            try:
                item = json.loads(path.read_text(encoding="utf-8"))
            except json.JSONDecodeError as error:
                problems.append(f"{day}/{path.name}: not valid JSON ({error})")
                continue
            item_problems = check_story(item, day, path.stem)
            key = item.get("dedupe_key")
            if key and key in seen:
                item_problems.append(f"{item.get('id')}: duplicate of {seen[key]} (same dedupe_key)")
            if item_problems:
                problems += item_problems
                continue
            seen[key] = item["id"]
            stories.append(item)
        verified = [s for s in stories if s["review"]["status"] == "verified"]
        if len(verified) > DAILY_TARGET:
            problems.append(f"edition {day}: {len(verified)} verified stories; the maximum is {DAILY_TARGET}")
            verified = verified[:DAILY_TARGET]
        verified.sort(key=lambda s: (s["primary_source"]["published"], s["id"]), reverse=True)
        editions.append({**meta, "date": day, "target": DAILY_TARGET, "stories": stories, "verified": verified})
    editions.reverse()
    return editions, problems


def public_archive(editions: list[dict]) -> list[dict]:
    """What the website receives: verified stories only, plus honest counts."""
    out = []
    for e in editions:
        out.append({
            "date": e["date"],
            "target": e["target"],
            "note": e.get("note"),
            "stories": e["verified"],
            "not_verified_count": len(e["stories"]) - len(e["verified"]),
            "considered_count": len(e.get("considered") or []),
        })
    return out
