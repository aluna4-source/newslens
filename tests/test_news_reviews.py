"""AI source checks of news items (content/news_reviews.json): honest labels, complete fields, queue shrinks."""
import json
from pathlib import Path

import app as newslens

FILE = Path(__file__).resolve().parent.parent / "content" / "news_reviews.json"


def test_reviews_are_labelled_as_ai_and_complete():
    data = json.loads(FILE.read_text(encoding="utf-8"))
    assert data["method"] == "ai_source_check" and "AI" in data["checked_by"]
    assert "human" not in json.dumps(data).lower().replace("human smuggling", "").replace("human trafficking", "")
    for iid, r in data["items"].items():
        assert r["what"] and r["who"] and r["status"] in ("current", "uncertain", "outdated"), iid
        assert len(r["what"]) < 420, iid  # short, plain explanations


def test_reviewed_items_leave_the_review_queue_and_are_marked():
    items = newslens._news_items({"items": [{"id": "fe1a960cbc89", "title": "Litigation-Related Update", "summary": "A court order about parole and fees " * 3,
                                             "published": "2026-10-26T00:00:00", "feed": "alert", "url": "https://www.uscis.gov/x", "source": "USCIS"}]})
    auto = items[0]["auto"]
    assert auto["review"] is False and auto["ai_checked"] is True and auto["method"] == "ai_source_check"
    assert newslens.build_review_queue([], items) == []


def test_unreviewed_complicated_items_stay_in_the_queue():
    items = newslens._news_items({"items": [{"id": "not-reviewed", "title": "Court order delays", "summary": "A court order about delays " * 3,
                                             "published": "2026-10-26T00:00:00", "feed": "alert", "url": "https://www.uscis.gov/y", "source": "USCIS"}]})
    assert items[0]["auto"]["review"] is True and "ai_checked" not in items[0]["auto"]
    assert len(newslens.build_review_queue([], items)) == 1
