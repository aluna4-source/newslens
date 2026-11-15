"""
Tests for NewsLens Version 2 (immigration library and policy tracker).

These tests never use the internet. Bill records are tiny invented XML
samples shaped like the official GovInfo files; they are labeled as test data
and are not real bills.
"""

import json
import os
import sys
from datetime import date

import pytest

PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, PROJECT_DIR)

from content import LEVELS, LANGS, TOPICS, ContentStore, check_chapter  # noqa: E402
from sources import (  # noqa: E402
    DataStore, classify_policy, congress_end_date, current_congress,
    derive_status, parse_bill_status_xml,
)


# ---------------------------------------------------------------------------
# Legislative status: passing one chamber must never look like a law
# ---------------------------------------------------------------------------

def act(code, text, type_="Floor"):
    return {"code": code, "text": text, "type": type_, "date": "2025-01-01"}

INTRO = act("1000", "Introduced in House", "IntroReferral")
REFER = act("H11100", "Referred to the House Committee on the Judiciary.", "IntroReferral")
PASS_H = act("8000", "Passed/agreed to in House: On passage Passed.")
PASS_S = act("17000", "Passed/agreed to in Senate: Passed Senate.")
PRES = act("28000", "Presented to President.", "President")
SIGN = act("36000", "Signed by President.", "BecameLaw")
VETO = act("31000", "Vetoed by President.", "Veto")
TODAY = date(2026, 11, 12)  # during the 119th Congress


class TestDeriveStatus:
    def status(self, actions, laws=(), congress=119, origin="House"):
        return derive_status(list(actions), list(laws), congress, origin, today=TODAY)

    def test_introduced_only(self):
        assert self.status([INTRO])["status"] == "introduced"

    def test_in_committee(self):
        assert self.status([INTRO, REFER])["status"] == "in_committee"

    def test_passed_house_is_not_law(self):
        s = self.status([INTRO, REFER, PASS_H])
        assert s["status"] == "passed_house"
        assert not any(step["done"] for step in s["steps"] if step["id"] == "law")

    def test_passed_both(self):
        assert self.status([INTRO, PASS_H, PASS_S])["status"] == "passed_both"

    def test_sent_to_president(self):
        assert self.status([INTRO, PASS_H, PASS_S, PRES])["status"] == "to_president"

    def test_signed_into_law_needs_a_law_number(self):
        laws = [{"type": "Public Law", "number": "119-0"}]
        assert self.status([INTRO, PASS_H, PASS_S, PRES, SIGN], laws)["status"] == "signed_into_law"
        # "Signed" text without a public law number is not treated as law
        assert self.status([INTRO, PASS_H, PASS_S, PRES, SIGN])["status"] == "to_president"

    def test_became_law_without_signature(self):
        laws = [{"type": "Public Law", "number": "119-0"}]
        assert self.status([INTRO, PASS_H, PASS_S, PRES], laws)["status"] == "became_law"

    def test_vetoed(self):
        assert self.status([INTRO, PASS_H, PASS_S, PRES, VETO])["status"] == "vetoed"

    def test_old_congress_bill_did_not_become_law(self):
        s = self.status([INTRO, PASS_H], congress=118)
        assert s["status"] == "did_not_become_law"
        assert s["furthest_stage"] == "passed_house"

    def test_senate_bills_show_senate_first(self):
        ids = [s["id"] for s in self.status([INTRO], origin="Senate")["steps"]]
        assert ids.index("passed_senate") < ids.index("passed_house")


def test_current_congress():
    assert current_congress(date(2025, 1, 3)) == 119
    assert current_congress(date(2026, 11, 12)) == 119
    assert current_congress(date(2027, 1, 2)) == 119
    assert current_congress(date(2027, 1, 3)) == 120
    assert congress_end_date(119) == "2027-01-03"


SAMPLE_XML = b"""<?xml version="1.0" encoding="utf-8"?>
<billStatus><bill>
  <number>9999</number><type>HR</type><congress>119</congress>
  <originChamber>House</originChamber><introducedDate>2025-02-01</introducedDate>
  <title>TEST ONLY: Invented Example Act (not a real bill)</title>
  <policyArea><name>Immigration</name></policyArea>
  <legislationUrl>https://www.congress.gov/bill/119th-congress/house-bill/9999</legislationUrl>
  <updateDate>2026-01-01T00:00:00Z</updateDate>
  <sponsors><item><fullName>Rep. Example, Pat [X-ZZ]</fullName><party>X</party><state>ZZ</state></item></sponsors>
  <cosponsors><item><party>X</party></item><item><party>Y</party></item></cosponsors>
  <committees><item><name>Judiciary Committee</name></item></committees>
  <actions>
    <item><actionDate>2025-03-01</actionDate><text>Passed/agreed to in House: On passage Passed.</text>
      <type>Floor</type><actionCode>8000</actionCode><sourceSystem><name>Library of Congress</name></sourceSystem></item>
    <item><actionDate>2025-02-01</actionDate><text>Introduced in House</text>
      <type>IntroReferral</type><actionCode>1000</actionCode><sourceSystem><name>Library of Congress</name></sourceSystem></item>
  </actions>
  <summaries><summary><versionCode>00</versionCode><actionDate>2025-02-01</actionDate>
    <actionDesc>Introduced in House</actionDesc><updateDate>2025-02-05T00:00:00Z</updateDate>
    <text>&lt;p&gt;&lt;strong&gt;Invented Example Act&lt;/strong&gt;&lt;/p&gt;&lt;p&gt;This test text is &lt;em&gt;invented&lt;/em&gt;.&lt;/p&gt;</text>
  </summary></summaries>
  <latestAction><actionDate>2025-03-01</actionDate><text>Passed/agreed to in House: On passage Passed.</text></latestAction>
</bill></billStatus>"""


def test_parse_bill_status_xml():
    bill = parse_bill_status_xml(SAMPLE_XML)
    assert bill["key"] == "119-hr-9999"
    assert bill["label"] == "H.R. 9999"
    assert bill["status"]["status"] == "passed_house"
    assert bill["cosponsor_count"] == 2
    assert bill["sponsors"][0]["name"].startswith("Rep. Example")
    assert bill["crs_summary"]["text"] == "Invented Example Act\n\nThis test text is invented."
    assert bill["timeline"][0]["date"] == "2025-03-01"  # newest first
    assert bill["congress_gov_url"].startswith("https://www.congress.gov/")


class TestPolicyClassification:
    def test_proposed_rule_is_not_in_effect(self):
        assert classify_policy({"type": "Proposed Rule"}, TODAY)["state"] == "proposed"

    def test_future_effective_date_is_scheduled(self):
        doc = {"type": "Rule", "effective_on": "2027-01-01"}
        assert classify_policy(doc, TODAY)["state"] == "scheduled"

    def test_past_effective_date(self):
        doc = {"type": "Rule", "effective_on": "2026-01-01"}
        assert classify_policy(doc, TODAY)["state"] == "took_effect"

    def test_categories_are_kept_separate(self):
        assert classify_policy({"type": "Presidential Document"}, TODAY)["category"] == "executive"
        assert classify_policy({"type": "Rule"}, TODAY)["category"] == "agency_rule"
        assert classify_policy({"type": "Notice"}, TODAY)["category"] == "agency_notice"

    def test_comments_open(self):
        doc = {"type": "Proposed Rule", "comments_close_on": "2026-12-01"}
        assert classify_policy(doc, TODAY)["comments_open"] is True


# ---------------------------------------------------------------------------
# The real library content: every chapter must be complete and sourced
# ---------------------------------------------------------------------------

def test_all_library_content_is_complete():
    books, problems = ContentStore(os.path.join(PROJECT_DIR, "content")).books()
    assert problems == []
    assert {t["book"] for t in TOPICS} <= {b["id"] for b in books}, "every topic card needs a book"
    for book in books:
        for ch in book["chapters"]:
            for level in LEVELS:
                for lang in LANGS:
                    assert ch["levels"][level][lang], (book["id"], ch["id"], level, lang)
            # Reading levels must be genuinely different text
            assert ch["levels"]["simple"]["en"] != ch["levels"]["detailed"]["en"]
            assert all(s["url"].startswith("https://") for s in ch["sources"])
            if ch.get("time_sensitive_note"):
                assert ch["time_sensitive_note"]["en"] and ch["time_sensitive_note"]["es"]


def test_chapter_check_catches_missing_spanish():
    chapter = {"id": "x", "title": {"en": "T", "es": "T"},
               "levels": {lv: {"en": ["p"], "es": ["p"]} for lv in LEVELS},
               "sources": [{"url": "https://example.gov"}], "last_verified": "2026-11-12"}
    assert check_chapter(chapter) == []
    chapter["levels"]["simple"]["es"] = []
    assert check_chapter(chapter)


def test_watchlist_has_no_status_written_by_hand():
    items = json.load(open(os.path.join(PROJECT_DIR, "content", "bills", "watchlist.json"), encoding="utf-8"))
    assert items
    for item in items:
        assert not {"status", "latest_action", "sponsors"} & set(item), "status must come from the official record"
        for part in ("what", "why", "who", "change"):
            assert item["explain"][part]["en"] and item["explain"][part]["es"]


# ---------------------------------------------------------------------------
# Website endpoints (offline: no downloads during tests)
# ---------------------------------------------------------------------------

@pytest.fixture
def web(tmp_path, monkeypatch):
    import app as app_module
    store = DataStore(tmp_path, os.path.join(PROJECT_DIR, "content", "bills", "watchlist.json"))
    monkeypatch.setattr(app_module, "data_store", store)
    monkeypatch.setattr(app_module, "AUTO_REFRESH", False)
    app_module.app.config["TESTING"] = True
    return app_module.app.test_client(), store


def test_home_page_loads(web):
    client, _ = web
    response = client.get("/")
    assert response.status_code == 200
    assert b"NewsLens" in response.data


def test_content_endpoint(web):
    client, _ = web
    data = client.get("/api/content").get_json()
    assert len(data["books"]) >= 9 and data["problem_count"] == 0


def test_bills_endpoint_without_download_says_so(web):
    client, _ = web
    data = client.get("/api/bills").get_json()
    assert data["bills"] == [] and data["fetched_at"] is None


def test_bills_endpoint_merges_explanations(web):
    client, store = web
    bill = parse_bill_status_xml(SAMPLE_XML)
    store._write("bills", {"fetched_at": "2026-11-12T12:00:00+00:00", "bills": [bill]})
    data = client.get("/api/bills").get_json()
    assert data["bills"][0]["status"]["status"] == "passed_house"
    assert data["bills"][0]["explain"] is None  # not in the watchlist, so no invented explanation
    assert isinstance(data["congress_key_configured"], bool)  # only says whether a key exists, never the key


def test_unknown_refresh_name(web):
    client, _ = web
    assert client.post("/api/refresh/nope").status_code == 404


def test_unknown_page_serves_app_but_unknown_api_is_404(web):
    client, _ = web
    assert client.get("/some/page").status_code == 200
    assert client.get("/api/nothing").status_code == 404


# ---------------------------------------------------------------------------
# Version 2.1: agency news feed, stale-data warning, news endpoint
# ---------------------------------------------------------------------------

from sources import parse_rss  # noqa: E402

SAMPLE_RSS = b"""<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0"><channel><title>TEST ONLY feed (invented)</title>
  <item><title>TEST ONLY: Older invented release</title><link>https://www.uscis.gov/test-older</link>
    <pubDate>Tue, 03 Nov 26 14:13:26 -0500</pubDate><description>&lt;p&gt;Invented &lt;b&gt;text&lt;/b&gt;.&lt;/p&gt;</description></item>
  <item><title>TEST ONLY: Newer invented release</title><link>https://www.uscis.gov/test-newer</link>
    <pubDate>Fri, 06 Nov 26 15:57:01 -0500</pubDate><description>Plain text.</description></item>
  <item><title>No link, so it must be skipped</title><pubDate>Fri, 06 Nov 26 15:57:01 -0500</pubDate></item>
  <item><title>Insecure link, so it must be skipped</title><link>http://example.com/x</link></item>
</channel></rss>"""


def test_parse_rss_keeps_dates_sorts_newest_first_and_skips_bad_items():
    items = parse_rss(SAMPLE_RSS, "Test Agency")
    assert [i["title"] for i in items] == ["TEST ONLY: Newer invented release", "TEST ONLY: Older invented release"]
    assert items[0]["published"] == "2026-11-06"  # two-digit year read correctly
    assert items[1]["summary"] == "Invented text."  # HTML removed, words unchanged
    assert all(i["url"].startswith("https://") for i in items)


def test_stale_flag_after_24_hours(web):
    client, store = web
    store._write("bills", {"fetched_at": "2026-01-01T00:00:00+00:00", "bills": []})
    data = client.get("/api/bills").get_json()
    assert data["stale"] is True and data["age_hours"] > 24
    from datetime import datetime, timezone
    store._write("bills", {"fetched_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "bills": []})
    assert client.get("/api/bills").get_json()["stale"] is False


def test_news_endpoint_without_download_says_so(web):
    client, _ = web
    data = client.get("/api/news").get_json()
    assert data["items"] == [] and data["fetched_at"] is None and data["stale"] is False


def test_news_endpoint_serves_saved_items(web):
    client, store = web
    store._write("news", {"fetched_at": "2026-11-13T12:00:00+00:00", "items": parse_rss(SAMPLE_RSS, "Test Agency")})
    data = client.get("/api/news").get_json()
    assert len(data["items"]) == 2 and data["items"][0]["source"] == "Test Agency"


def test_refresh_accepts_news(web, monkeypatch):
    client, store = web
    calls = []
    monkeypatch.setattr(store, "refresh_in_background", lambda name, force=False: calls.append(name) or True)
    assert client.post("/api/refresh/news").status_code == 200
    assert calls == ["news"]  # no real download during tests
