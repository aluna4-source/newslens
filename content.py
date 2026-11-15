"""
Loads NewsLens's reviewed reading content (the library and bill explanations)
from the content/ folder and checks that each file has what the website needs.

The content is written in advance from official sources and stored as JSON
files, so the website doesn't need any AI service to show it.
"""

from __future__ import annotations

import json
from pathlib import Path

LEVELS = ("simple", "standard", "detailed")
LANGS = ("en", "es")

TOPICS = [
    {"id": "asylum", "book": "asylum", "icon": "shield",
     "title": {"en": "Asylum and Refugees", "es": "Asilo y refugiados"},
     "blurb": {"en": "Protection for people fleeing persecution",
               "es": "Protección para personas que huyen de la persecución"}},
    {"id": "daca", "book": "daca", "icon": "graduation",
     "title": {"en": "DACA", "es": "DACA"},
     "blurb": {"en": "Deferred Action for Childhood Arrivals",
               "es": "Acción Diferida para los Llegados en la Infancia"}},
    {"id": "visas", "book": "visas", "icon": "passport",
     "title": {"en": "Visas", "es": "Visas"},
     "blurb": {"en": "Visitor, student, work, and immigrant visas",
               "es": "Visas de visitante, estudiante, trabajo e inmigrante"}},
    {"id": "green-cards", "book": "green-cards", "icon": "card",
     "title": {"en": "Green Cards", "es": "Green Card (residencia permanente)"},
     "blurb": {"en": "Lawful permanent residence", "es": "Residencia permanente legal"}},
    {"id": "citizenship", "book": "citizenship", "icon": "flag",
     "title": {"en": "Citizenship", "es": "Ciudadanía"},
     "blurb": {"en": "Birth, parents, and naturalization",
               "es": "Por nacimiento, por los padres y por naturalización"}},
    {"id": "removal", "book": "deportation-removal", "icon": "door",
     "title": {"en": "Deportation and Removal", "es": "Deportación y expulsión"},
     "blurb": {"en": "Removal proceedings and forms of relief",
               "es": "Procesos de expulsión y formas de alivio"}},
    {"id": "courts", "book": "immigration-courts", "icon": "gavel",
     "title": {"en": "Immigration Courts", "es": "Cortes de inmigración"},
     "blurb": {"en": "Hearings, judges, and appeals", "es": "Audiencias, jueces y apelaciones"}},
    {"id": "legislation", "book": "immigration-legislation", "icon": "capitol",
     "title": {"en": "Immigration Legislation", "es": "Legislación de inmigración"},
     "blurb": {"en": "How Congress makes immigration law",
               "es": "Cómo el Congreso crea las leyes de inmigración"}},
    {"id": "rights", "book": "know-your-rights", "icon": "scale",
     "title": {"en": "Know Your Rights", "es": "Conozca sus derechos"},
     "blurb": {"en": "Constitutional rights, whatever your status",
               "es": "Derechos constitucionales, sin importar su estatus"}},
]


def _bilingual(value) -> bool:
    return isinstance(value, dict) and all(isinstance(value.get(l), str) and value[l].strip() for l in LANGS)


def check_chapter(chapter: dict) -> list[str]:
    """Lists problems that would break the reader. An empty list means it's fine."""
    problems = []
    cid = chapter.get("id", "?")
    if not _bilingual(chapter.get("title")):
        problems.append(f"{cid}: title needs English and Spanish")
    levels = chapter.get("levels") or {}
    for level in LEVELS:
        for lang in LANGS:
            paragraphs = (levels.get(level) or {}).get(lang)
            if not (isinstance(paragraphs, list) and paragraphs and all(isinstance(p, str) for p in paragraphs)):
                problems.append(f"{cid}: missing {level} text in {lang}")
    if not chapter.get("sources"):
        problems.append(f"{cid}: no sources listed")
    for source in chapter.get("sources") or []:
        if not str(source.get("url", "")).startswith("https://"):
            problems.append(f"{cid}: a source has no https link")
    if not chapter.get("last_verified"):
        problems.append(f"{cid}: no last_verified date")
    return problems


class ContentStore:
    def __init__(self, content_dir: Path):
        self.content_dir = Path(content_dir)

    def books(self) -> tuple[list[dict], list[str]]:
        """Returns (books, problems). Books with broken chapters are still shown,
        minus the broken chapters, so one mistake doesn't take down the library."""
        books, problems = [], []
        for path in sorted((self.content_dir / "library").glob("*.json")):
            try:
                book = json.loads(path.read_text(encoding="utf-8"))
            except json.JSONDecodeError as error:
                problems.append(f"{path.name}: not valid JSON ({error})")
                continue
            good = []
            for chapter in book.get("chapters", []):
                chapter_problems = check_chapter(chapter)
                if chapter_problems:
                    problems += [f"{path.name}: {p}" for p in chapter_problems]
                else:
                    good.append(chapter)
            book["chapters"] = good
            if good and _bilingual(book.get("title")):
                books.append(book)
        books.sort(key=lambda b: b.get("order", 99))
        return books, problems

    def bill_explanations(self) -> dict[str, dict]:
        path = self.content_dir / "bills" / "watchlist.json"
        try:
            items = json.loads(path.read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError):
            return {}
        return {f"{int(i['congress'])}-{i['type'].lower()}-{i['number']}": i for i in items
                if i.get("congress") and i.get("type") and i.get("number")}
