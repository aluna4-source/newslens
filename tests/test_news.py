"""
Tests for Daily Immigration News (news.py, content/news/, /api/daily-news) and for
the official agency feed ordering. No internet is used.

They cover: freshness (the 7-day window), sorting (newest first), duplicate
detection, the five-per-day limit, source verification (official primary source,
reporting labeled as reporting), English/Spanish consistency, and that nothing
unverified is ever published.
"""

import copy
import json
import sys
from pathlib import Path

import pytest

PROJECT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_DIR))

import news  # noqa: E402
import sources  # noqa: E402
from news import DAILY_TARGET, check_story, load_archive, public_archive, spanish_mismatches  # noqa: E402

NEWS_DIR = PROJECT_DIR / "content" / "news"
EXPLANATIONS = PROJECT_DIR / "content" / "explanations"


def story(edition="2099-01-10", slug="test-story", published="2099-01-09", key=None, status="verified", **over):
    item = {
        "id": f"{edition}-{slug}", "edition": edition, "event_kind": "regulation",
        "headline": {"en": "TEST ONLY: an invented agency changes an invented form", "es": "SOLO PRUEBA: una agencia inventada cambia un formulario inventado"},
        "what_happened": {"en": "On January 9, 2099, an invented agency published 2 invented changes.", "es": "El 9 de enero de 2099, una agencia inventada publicó 2 cambios inventados."},
        "why_it_matters": {"en": "It is only a test.", "es": "Es solo una prueba."},
        "who_affected": {"en": "Nobody.", "es": "Nadie."},
        "background": {"en": "There is no background.", "es": "No hay contexto."},
        "status_note": {"en": "An invented final rule.", "es": "Una regla final inventada."},
        "primary_source": {"title": "Invented", "publisher": "Invented agency", "url": f"https://www.federalregister.gov/{slug}", "published": published, "official": True},
        "sources": [{"title": "Invented", "publisher": "Invented agency", "url": f"https://www.federalregister.gov/{slug}", "published": published,
                     "accessed": edition, "supports": "everything (test)", "kind": "official"}],
        "dedupe_key": key or f"test:{slug}",
        "review": {"status": status, "written_by": "test writer", "written_on": edition,
                   "checked_by": "test checker" if status == "verified" else None, "checked_on": edition if status == "verified" else None, "notes": ""},
    }
    item.update(over)
    return item


def write_edition(base, day, stories, note=None):
    folder = base / day
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "edition.json").write_text(json.dumps({"date": day, "target": 5, "note": note, "considered": []}), encoding="utf-8")
    for s in stories:
        (folder / f"{s['id'][len(day) + 1:]}.json").write_text(json.dumps(s), encoding="utf-8")


# ---------------------------------------------------------------------------
# One story
# ---------------------------------------------------------------------------

def test_good_story_passes():
    assert check_story(story(), "2099-01-10", "test-story") == []


@pytest.mark.parametrize("published,ok", [("2099-01-10", True), ("2099-01-04", True), ("2099-01-03", False), ("2099-01-11", False), ("2098-12-01", False)])
def test_freshness_window(published, ok):
    problems = check_story(story(published=published), "2099-01-10", "test-story")
    assert (problems == []) == ok, problems


def test_primary_source_must_be_official():
    s = story()
    s["primary_source"]["url"] = s["sources"][0]["url"] = "https://example-news.com/story"
    assert any("must be official" in p for p in check_story(s))


def test_court_record_counts_as_primary():
    s = story()
    s["primary_source"]["url"] = s["sources"][0]["url"] = "https://storage.courtlistener.com/recap/x.pdf"
    s["sources"][0]["kind"] = "court"
    assert check_story(s) == []


def test_government_page_cannot_be_labeled_reporting():
    s = story()
    s["sources"].append({"title": "x", "url": "https://www.uscis.gov/x", "accessed": "2099-01-10", "supports": "x", "kind": "reporting"})
    assert any("reporting" in p for p in check_story(s))


def test_primary_source_must_be_listed():
    s = story()
    s["primary_source"]["url"] = "https://www.uscis.gov/other"
    assert any("also be listed" in p for p in check_story(s))


def test_spanish_must_have_the_same_numbers():
    s = story(what_happened={"en": "On January 9, 2099, an agency published 2 changes.", "es": "El 8 de enero de 2099, una agencia publicó 2 cambios."})
    assert any("numbers differ" in p for p in check_story(s))


def test_spanish_cannot_be_a_copy_of_english():
    s = story(why_it_matters={"en": "It is only a test case.", "es": "It is only a test case."})
    assert any("identical" in p for p in check_story(s))


def test_spanish_billions_are_allowed():
    assert spanish_mismatches({"x": {"en": "$69.5 billion and $1,060", "es": "69.500 millones y 1.060 dólares"}}, ("x",)) == []


def test_missing_spanish_is_caught():
    s = story(background={"en": "Background.", "es": ""})
    assert any("background" in p for p in check_story(s))


def test_checker_must_differ_from_writer():
    s = story()
    s["review"]["checked_by"] = s["review"]["written_by"]
    assert any("different" in p for p in check_story(s))


# ---------------------------------------------------------------------------
# The archive
# ---------------------------------------------------------------------------

def test_unverified_stories_are_never_published(tmp_path):
    write_edition(tmp_path, "2099-01-10", [story(slug="a"), story(slug="b", status="draft"), story(slug="c", status="awaiting_review")])
    editions, problems = load_archive(tmp_path)
    assert problems == []
    public = public_archive(editions)
    assert [s["id"] for s in public[0]["stories"]] == ["2099-01-10-a"]
    assert public[0]["not_verified_count"] == 2


def test_duplicates_across_days_are_rejected(tmp_path):
    write_edition(tmp_path, "2099-01-10", [story(slug="a", key="federalregister:2099-1")])
    write_edition(tmp_path, "2099-01-12", [story(edition="2099-01-12", slug="b", published="2099-01-11", key="federalregister:2099-1")])
    editions, problems = load_archive(tmp_path)
    assert any("duplicate" in p for p in problems)
    by_day = {e["date"]: e for e in editions}
    assert len(by_day["2099-01-10"]["verified"]) == 1 and by_day["2099-01-12"]["verified"] == []


def test_no_more_than_five_a_day(tmp_path):
    write_edition(tmp_path, "2099-01-10", [story(slug=f"s{i}") for i in range(DAILY_TARGET + 1)])
    editions, problems = load_archive(tmp_path)
    assert any("maximum" in p for p in problems)
    assert len(editions[0]["verified"]) == DAILY_TARGET


def test_editions_and_stories_are_newest_first(tmp_path):
    write_edition(tmp_path, "2099-01-10", [story(slug="old", published="2099-01-05"), story(slug="new", published="2099-01-09")])
    write_edition(tmp_path, "2099-01-12", [story(edition="2099-01-12", slug="x", published="2099-01-12")])
    editions, _ = load_archive(tmp_path)
    assert [e["date"] for e in editions] == ["2099-01-12", "2099-01-10"]
    assert [s["id"] for s in editions[1]["verified"]] == ["2099-01-10-new", "2099-01-10-old"]


def test_fewer_than_five_is_allowed_and_explained(tmp_path):
    note = {"en": "Only one recent development met the standard.", "es": "Solo una novedad reciente cumplió el estándar."}
    write_edition(tmp_path, "2099-01-10", [story()], note=note)
    editions, problems = load_archive(tmp_path)
    assert problems == [] and public_archive(editions)[0]["note"] == note


def test_daily_news_endpoint_shows_only_verified(tmp_path, monkeypatch):
    import app as app_module
    write_edition(tmp_path, "2099-01-10", [story(slug="a"), story(slug="b", status="draft")])
    monkeypatch.setattr(app_module, "NEWS_DIR", tmp_path)
    app_module.app.config["TESTING"] = True
    data = app_module.app.test_client().get("/api/daily-news").get_json()
    assert [s["id"] for s in data["editions"][0]["stories"]] == ["2099-01-10-a"]
    assert data["target"] == DAILY_TARGET


# ---------------------------------------------------------------------------
# The real archive and the real explanation library
# ---------------------------------------------------------------------------

def test_real_news_archive_is_valid():
    editions, problems = load_archive(NEWS_DIR)
    assert problems == [], problems
    keys = [s["dedupe_key"] for e in editions for s in e["stories"]]
    assert len(keys) == len(set(keys))
    for e in editions:
        assert len(e["verified"]) <= DAILY_TARGET


def test_real_explanations_have_matching_spanish_numbers():
    fields = ("headline", "what_happened", "simple_terms", "before", "who_affected", "status",
              "why_it_matters", "why_introduced", "time_sensitive_note")
    for path in sorted(EXPLANATIONS.glob("*/*.json")):
        item = json.loads(path.read_text(encoding="utf-8"))
        problems = spanish_mismatches(item, fields)
        for en, es in zip(item["what_changes"]["en"], item["what_changes"]["es"]):
            problems += spanish_mismatches({"change": {"en": en, "es": es}}, ("change",))
        assert problems == [], (path.stem, problems)


# ---------------------------------------------------------------------------
# Official agency feed: newest first, alerts merged without duplicates
# ---------------------------------------------------------------------------

RSS = """<?xml version="1.0"?><rss version="2.0"><channel><title>t</title>{items}</channel></rss>"""
ITEM = "<item><title>{t}</title><link>https://www.uscis.gov/{t}</link><pubDate>{d}</pubDate></item>"


def test_agency_feed_is_newest_first(monkeypatch):
    import sources
    releases = RSS.format(items=ITEM.format(t="r-old", d="Mon, 02 Nov 2099 10:00:00 -0500") + ITEM.format(t="shared", d="Tue, 03 Nov 2099 10:00:00 -0500"))
    alerts = RSS.format(items=ITEM.format(t="a-new", d="Fri, 06 Nov 2099 10:00:00 -0500") + ITEM.format(t="shared", d="Tue, 03 Nov 2099 10:00:00 -0500"))
    monkeypatch.setattr(sources, "_get", lambda url, **kw: (releases if url == sources.USCIS_NEWS_RSS else alerts).encode())
    items = sources.fetch_agency_news()
    assert [i["title"] for i in items] == ["a-new", "shared", "r-old"]
    assert [i["feed"] for i in items] == ["alert", "news_release", "news_release"]


# ---------- Reliability: retries, "no news" vs "failed", saved copy kept ----------
def test_failed_refresh_keeps_saved_items_and_says_failed(tmp_path, monkeypatch):
    store = sources.DataStore(tmp_path, tmp_path / "w.json")
    item = {"id": "a", "title": "Old release", "url": "https://x.gov/a", "published": "2099-01-01"}
    store._write("news", {"fetched_at": "2026-01-01T00:00:00+00:00", "items": [item]})
    monkeypatch.setattr(sources, "fetch_agency_news", lambda: (_ for _ in ()).throw(ValueError("bad feed")))
    data = store.refresh_news()
    assert data["items"] == [item] and data["last_check_status"] == "failed" and "bad feed" in data["last_error"]
    assert data["fetched_at"] == "2026-01-01T00:00:00+00:00"  # last success is not overwritten


def test_no_new_items_is_ok_not_failed_and_duplicates_removed(tmp_path, monkeypatch):
    store = sources.DataStore(tmp_path, tmp_path / "w.json")
    a = {"id": "a", "title": "Same Title!", "url": "https://x.gov/a", "published": "2099-01-01"}
    b = {"id": "b", "title": "same title", "url": "https://x.gov/b", "published": "2099-01-01"}  # repeat of a
    monkeypatch.setattr(sources, "fetch_agency_news", lambda: [dict(a), dict(b)])
    first = store.refresh_news()
    assert [i["id"] for i in first["items"]] == ["a"] and first["new_count"] == 1
    monkeypatch.setattr(sources, "fetch_agency_news", lambda: [dict(a)])
    second = store.refresh_news()
    assert second["last_check_status"] == "ok" and second["new_count"] == 0 and second["last_error"] is None


def test_items_that_leave_the_feed_are_kept_for_a_while(tmp_path, monkeypatch):
    store = sources.DataStore(tmp_path, tmp_path / "w.json")
    old = {"id": "o", "title": "Older", "url": "https://x.gov/o", "published": "2099-01-01"}
    new = {"id": "n", "title": "Newer", "url": "https://x.gov/n", "published": "2099-02-01"}
    monkeypatch.setattr(sources, "fetch_agency_news", lambda: [old])
    store.refresh_news()
    monkeypatch.setattr(sources, "fetch_agency_news", lambda: [new])
    assert {i["id"] for i in store.refresh_news()["items"]} == {"o", "n"}


def test_download_retries_temporary_errors_only(monkeypatch):
    calls = []
    def boom(*a, **k):
        calls.append(1); raise TimeoutError("slow")
    monkeypatch.setattr(sources.urllib.request, "urlopen", boom)
    monkeypatch.setattr(sources, "RETRY_DELAYS", (0, 0))
    try:
        sources._get("https://x.gov/f")
    except sources.SourceError:
        pass
    assert len(calls) == 3
