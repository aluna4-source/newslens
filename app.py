"""
NewsLens web server (Version 2: immigration education and policy tracker).

Run it with:   .venv/bin/python app.py
Then open:     http://127.0.0.1:5050

It only listens on your own computer (127.0.0.1), so nobody else on your
network can reach it. Everything is free:
  - Library chapters are stored in content/library/ (written from official sources).
  - Bills come from GovInfo / Congress.gov official records (free).
  - Policy updates come from the Federal Register API (free).
No AI service is called by this website.
"""

from autoexplain import build_review_queue, explain_news, explain_policy
import json
import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request

from content import TOPICS, ContentStore
from explanations import load_all as load_explanations, public_view
from news import DAILY_TARGET, load_archive, public_archive
from sources import DataStore, current_congress

PROJECT_DIR = Path(__file__).resolve().parent

# Optional settings (for example a free CONGRESS_API_KEY) can go in .env.
load_dotenv(PROJECT_DIR / ".env")

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 1_000_000

# Privacy: don't write a log line for every page or file a visitor requests (IP address,
# time, path). Only warnings and errors are printed. Nothing a visitor types into NewsLens
# reaches the server anyway: searches and the process tracker run in the browser.
logging.getLogger("werkzeug").setLevel(logging.WARNING)

content_store = ContentStore(PROJECT_DIR / "content")
data_store = DataStore(
    Path(os.environ.get("NEWSLENS_CACHE_DIR") or PROJECT_DIR / "data" / "cache"),
    PROJECT_DIR / "content" / "bills" / "watchlist.json",
)
AUTO_REFRESH = os.environ.get("NEWSLENS_OFFLINE", "").strip() != "1"
STALE_AFTER_HOURS = 24
EXPLANATIONS_DIR = PROJECT_DIR / "content" / "explanations"
NEWS_DIR = PROJECT_DIR / "content" / "news"


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/content")
def get_content():
    books, problems = content_store.books()
    return jsonify(topics=TOPICS, books=books, problem_count=len(problems))


def _freshness(name: str, data: dict | None) -> dict:
    if AUTO_REFRESH and data_store.is_stale(name):
        data_store.refresh_in_background(name)
    data = data or {}
    age = data_store.age_hours(name)
    return {
        "fetched_at": data.get("fetched_at"),
        "age_hours": age,
        # More than a day old means the last automatic check didn't succeed.
        "stale": age is not None and age > STALE_AFTER_HOURS,
        "refreshing": data_store.is_refreshing(name),
        "last_error": data.get("last_error"),
        "last_error_at": data.get("last_error_at"),
        "last_checked_at": data.get("last_checked_at"),
        "last_check_status": data.get("last_check_status"),
        "new_count": data.get("new_count"),
        "source": data.get("source"),
    }


@app.get("/api/bills")
def get_bills():
    data = data_store.read("bills")
    explanations = content_store.bill_explanations()
    explained, _ = load_explanations(EXPLANATIONS_DIR)
    bills = []
    for bill in (data or {}).get("bills", []):
        extra = explanations.get(bill["key"], {})
        bills.append({**bill, **public_view(explained.get(bill["key"])),
                      "topics": extra.get("topics", ["legislation"]),
                      "explain": extra.get("explain"),
                      "impacts": extra.get("impacts"),
                      "explained_from": extra.get("explained_from"),
                      "explain_sources": extra.get("sources", [])})
    return jsonify(
        bills=bills,
        current_congress=current_congress(),
        discovery=(data or {}).get("discovery"),
        congress_key_configured=bool(os.environ.get("CONGRESS_API_KEY", "").strip()),
        **_freshness("bills", data),
    )


def _policy_documents(data, explained):
    """Saved documents + reviewed explanation (if any). Reviewed ones are never replaced;
    the others get a clearly labelled automatic note, or a place in the review queue."""
    documents = []
    for doc in (data or {}).get("documents", []):
        doc = {**doc, **public_view(explained.get(doc["id"]))}
        if not doc.get("explanation"):
            doc["auto"] = explain_policy(doc)
        documents.append(doc)
    return documents


NEWS_REVIEWS_FILE = PROJECT_DIR / "content" / "news_reviews.json"


def _news_reviews() -> dict:
    """AI source checks of news items (content/news_reviews.json). Written by Claude, never by a person."""
    try:
        return json.loads(NEWS_REVIEWS_FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def _news_item(i: dict, reviews: dict) -> dict:
    auto = explain_news(i)
    r = (reviews.get("items") or {}).get(i.get("id"))
    if r:  # read against the official page by an AI reviewer: a short plain explanation replaces the "no explanation yet" note
        auto = {**auto, "review": False, "review_reasons": [], "ai_checked": True, "method": reviews.get("method", "ai_source_check"),
                "checked_on": reviews.get("checked_on"), "what": r["what"], "who": r["who"], "dates": r.get("dates", ""),
                "careful": r.get("careful", ""), "status": r.get("status", "current"), "facts": {}}
    elif i.get("id") in (reviews.get("page_matched") or {}).get("ids", []) and not auto.get("review"):
        auto = {**auto, "page_matched": True, "checked_on": reviews["page_matched"].get("checked_on")}
    return {**i, "auto": auto}


def _news_items(data):
    reviews = _news_reviews()
    return [_news_item(i, reviews) for i in (data or {}).get("items", [])]


@app.get("/api/review-queue")
def get_review_queue():
    """Announcements that were NOT explained automatically because they may be complicated. For the maintainer."""
    explained, _ = load_explanations(EXPLANATIONS_DIR)
    docs = _policy_documents(data_store.read("policy"), explained)
    return jsonify(queue=build_review_queue(docs, _news_items(data_store.read("news"))))


@app.get("/api/policy")
def get_policy():
    data = data_store.read("policy")
    explained, _ = load_explanations(EXPLANATIONS_DIR)
    return jsonify(documents=_policy_documents(data, explained), **_freshness("policy", data))


@app.get("/api/explanations/status")
def explanations_status():
    """Which explanations are verified, shown with a legal-status warning, or not shown (for the README and tests)."""
    explained, problems = load_explanations(EXPLANATIONS_DIR)
    states = {k: public_view(v)["review_status"] for k, v in explained.items()}
    verified = sorted(k for k, s in states.items() if s == "verified")
    unconfirmed = sorted(k for k, s in states.items() if s == "status_unconfirmed")
    return jsonify(verified=verified, status_unconfirmed=unconfirmed,
                   not_verified=sorted(set(explained) - set(verified) - set(unconfirmed)), problems=problems)


@app.get("/api/daily-news")
def get_daily_news():
    """Daily Immigration News: verified plain-language summaries, by day (newest first)."""
    editions, problems = load_archive(NEWS_DIR)
    return jsonify(editions=public_archive(editions), target=DAILY_TARGET, problem_count=len(problems))


@app.get("/api/news")
def get_news():
    """Official agency news releases (USCIS RSS feed), stored with fetch time."""
    data = data_store.read("news")
    return jsonify(items=_news_items(data), **_freshness("news", data))


@app.get("/api/press")
def get_press():
    """Independent journalism about immigration (public RSS), kept apart from official sources."""
    data = data_store.read("press")
    return jsonify(items=(data or {}).get("items", []), **_freshness("press", data))


@app.post("/api/refresh/<name>")
def refresh(name):
    if name not in ("bills", "policy", "news", "press"):
        return jsonify(error="Unknown data set."), 404
    started = data_store.refresh_in_background(name, force=True)
    message = ("Checking the official sources now…" if started else
               "Already checked in the last minute, or a check is still running.")
    return jsonify(started=started, message=message)


@app.errorhandler(404)
def not_found(error):
    if request.path.startswith("/api/"):
        return jsonify(error="Not found."), 404
    return render_template("index.html"), 200


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5050"))
    print(f"\nNewsLens is running. Open http://127.0.0.1:{port} in your browser.")
    print("Press Control-C in this window to stop it.\n")
    app.run(host="127.0.0.1", port=port, debug=False)
