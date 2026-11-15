"""
Article and summary storage for NewsLens (no-cost "Claude Code import" mode).

How it works:
  articles/a1.json   - an article you added on the website (written by NewsLens)
  summaries/a1.json  - the summary Claude Code wrote for it (via the skill)

Everything is stored only on this computer. When a summary is shown, the
quotes are always checked against the ORIGINAL article file, never against
anything the AI supplied.
"""

import hashlib
import json
import re
from datetime import datetime
from pathlib import Path

from summarizer import check_key_points, validate_input

SUMMARY_SCHEMA_VERSION = 1
ARTICLE_ID_PATTERN = re.compile(r"^a[1-9][0-9]{0,5}$")


def text_checksum(text: str) -> str:
    """A fingerprint of the article text. Any change to the text changes it."""
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def is_valid_article_id(article_id: str) -> bool:
    return bool(ARTICLE_ID_PATTERN.match(article_id or ""))


# ---------------------------------------------------------------------------
# Checking a summary file written by Claude Code
# ---------------------------------------------------------------------------

def _is_text(value) -> bool:
    return isinstance(value, str) and value.strip() != ""


def validate_summary(data, article_id: str) -> list[str]:
    """Returns a list of problems with a summary file (empty list = OK)."""
    if not isinstance(data, dict):
        return ["The summary file must contain a single JSON object."]

    problems = []
    if data.get("schema_version") != SUMMARY_SCHEMA_VERSION:
        problems.append(f"schema_version should be {SUMMARY_SCHEMA_VERSION}.")
    if data.get("article_id") != article_id:
        problems.append(f"article_id should be \"{article_id}\" (found {data.get('article_id')!r}).")

    generated_by = data.get("generated_by")
    if not isinstance(generated_by, dict):
        problems.append("generated_by is missing (it should record tool, model, date, prompt_version).")
    else:
        for field in ("tool", "model", "date", "prompt_version"):
            if not _is_text(generated_by.get(field)):
                problems.append(f"generated_by.{field} is missing or empty.")

    if data.get("article_language") not in ("en", "es", "other"):
        problems.append("article_language must be \"en\", \"es\", or \"other\".")
    for field in ("summary_en", "summary_es"):
        if not _is_text(data.get(field)):
            problems.append(f"{field} is missing or empty.")

    key_points = data.get("key_points")
    if not isinstance(key_points, list) or not key_points:
        problems.append("key_points must be a non-empty list.")
    else:
        for i, point in enumerate(key_points, start=1):
            if not isinstance(point, dict):
                problems.append(f"key_points item {i} must be an object.")
                continue
            for field in ("point_en", "point_es", "supporting_quote"):
                if not _is_text(point.get(field)):
                    problems.append(f"key_points item {i}: {field} is missing or empty.")

    notes = data.get("ai_notes")
    if not isinstance(notes, list):
        problems.append("ai_notes must be a list (it may be empty).")
    else:
        for i, note in enumerate(notes, start=1):
            if not isinstance(note, dict) or not _is_text(note.get("note_en")) or not _is_text(note.get("note_es")):
                problems.append(f"ai_notes item {i} needs note_en and note_es.")

    return problems


# ---------------------------------------------------------------------------
# The library
# ---------------------------------------------------------------------------

class LibraryError(Exception):
    def __init__(self, user_message: str, status: int = 400):
        super().__init__(user_message)
        self.user_message = user_message
        self.status = status


class Library:
    def __init__(self, base_dir):
        self.base_dir = Path(base_dir)
        self.articles_dir = self.base_dir / "articles"
        self.summaries_dir = self.base_dir / "summaries"

    # ----- paths -----
    def _article_path(self, article_id: str) -> Path:
        if not is_valid_article_id(article_id):
            raise LibraryError("That article ID is not valid.", 404)
        return self.articles_dir / f"{article_id}.json"

    def _summary_path(self, article_id: str) -> Path:
        if not is_valid_article_id(article_id):
            raise LibraryError("That article ID is not valid.", 404)
        return self.summaries_dir / f"{article_id}.json"

    def _existing_ids(self) -> list[str]:
        if not self.articles_dir.exists():
            return []
        ids = [p.stem for p in self.articles_dir.glob("a*.json") if is_valid_article_id(p.stem)]
        return sorted(ids, key=lambda i: int(i[1:]))

    # ----- articles -----
    def add_article(self, headline: str, source: str, text: str) -> dict:
        headline, source, text = headline.strip(), source.strip(), text.strip()
        problems = validate_input(headline, source, text)
        if problems:
            raise LibraryError(" ".join(problems), 400)

        self.articles_dir.mkdir(parents=True, exist_ok=True)
        ids = self._existing_ids()
        next_number = int(ids[-1][1:]) + 1 if ids else 1
        article = {
            "id": f"a{next_number}",
            "headline": headline,
            "source": source,
            "added": datetime.now().isoformat(timespec="seconds"),
            "sha256": text_checksum(text),
            "text": text,
        }
        path = self._article_path(article["id"])
        path.write_text(json.dumps(article, ensure_ascii=False, indent=2), encoding="utf-8")
        return article

    def load_article(self, article_id: str) -> dict:
        path = self._article_path(article_id)
        if not path.exists():
            raise LibraryError(f"Article {article_id} was not found.", 404)
        try:
            return json.loads(path.read_text(encoding="utf-8"))
        except (ValueError, OSError) as error:
            raise LibraryError(f"The article file {path.name} could not be read.", 500) from error

    def delete_article(self, article_id: str) -> None:
        article_path = self._article_path(article_id)
        if not article_path.exists():
            raise LibraryError(f"Article {article_id} was not found.", 404)
        article_path.unlink()
        summary_path = self._summary_path(article_id)
        if summary_path.exists():
            summary_path.unlink()

    # ----- summaries -----
    def view(self, article_id: str) -> dict:
        """
        Everything the website needs for one article:
          status = "waiting"          no summary file yet
                   "invalid"          summary file has problems (see "problems")
                   "ready"            summary OK
        plus article_changed = True if the article text no longer matches
        the fingerprint saved when it was added.
        """
        article = self.load_article(article_id)
        text = article.get("text", "")
        result = {
            "id": article_id,
            "headline": article.get("headline", ""),
            "source": article.get("source", ""),
            "added": article.get("added", ""),
            "article": text,
            "article_changed": text_checksum(text) != article.get("sha256"),
            "status": "waiting",
            "problems": [],
        }

        summary_path = self._summary_path(article_id)
        if not summary_path.exists():
            return result

        try:
            data = json.loads(summary_path.read_text(encoding="utf-8"))
        except ValueError as error:
            result.update(status="invalid", problems=[f"The summary file is not valid JSON: {error}"])
            return result

        problems = validate_summary(data, article_id)
        if problems:
            result.update(status="invalid", problems=problems)
            return result

        key_points = check_key_points(text, data["key_points"])
        result.update(
            status="ready",
            article_language=data["article_language"],
            summary_en=data["summary_en"],
            summary_es=data["summary_es"],
            key_points=key_points,
            ai_notes=data["ai_notes"],
            generated_by=data["generated_by"],
            quotes_found=sum(1 for kp in key_points if kp["quote_status"] == "found"),
            quotes_total=len(key_points),
        )
        return result

    def list_articles(self) -> list[dict]:
        items = []
        for article_id in self._existing_ids():
            try:
                v = self.view(article_id)
            except LibraryError as error:
                items.append({"id": article_id, "headline": "(unreadable file)", "source": "",
                              "added": "", "status": "invalid", "problems": [error.user_message],
                              "article_changed": False})
                continue
            items.append({
                key: v.get(key) for key in (
                    "id", "headline", "source", "added", "status", "problems",
                    "article_changed", "quotes_found", "quotes_total", "generated_by")
            })
        return items
