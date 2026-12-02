"""Rule-based automatic explanations: labelled, sourced, conservative, and never replacing reviewed ones."""
import json
import os
import sys
from datetime import date
from pathlib import Path

os.environ["NEWSLENS_OFFLINE"] = "1"
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import autoexplain as ax  # noqa: E402

TODAY = date(2026, 12, 1)
ABS = "The agency describes how people apply for a certain kind of work permit and which form to use for it."


def doc(**kw):
    base = {"id": "2026-1", "title": "Changes to Form I-765", "doc_type": "Proposed Rule", "abstract": ABS,
            "agencies": ["Homeland Security Department"], "publication_date": "2026-11-20", "effective_on": None,
            "comments_close_on": "2026-12-20", "url": "https://www.federalregister.gov/d/2026-1"}
    base.update(kw)
    return base


def test_proposed_rule_is_explained_with_dates_label_and_source():
    r = ax.explain_policy(doc(), TODAY)
    assert not r["review"] and r["kind"] == "proposed_rule"
    assert "not a rule yet" in r["what"] and "December 20, 2026" in " ".join(r["dates"])
    assert "I-765" in r["who"]  # named only because the official words contain it
    assert r["source"]["url"].startswith("https://") and r["source"]["official"] is True
    assert "A person has not checked it" in r["label"] and "faster or slower" in r["matters"]


def test_types_are_distinguished_by_official_type_not_keywords():
    rule = ax.explain_policy(doc(doc_type="Rule", effective_on="2027-01-05", comments_close_on=None), TODAY)
    assert rule["kind"] == "final_rule" and "starts on January 5, 2027" in " ".join(rule["dates"])
    pres = ax.explain_policy(doc(doc_type="Presidential Document", effective_on=None), TODAY)
    assert pres["kind"] == "presidential" and "not a law passed by Congress" in pres["what"]
    assert ax.explain_policy(doc(doc_type="Notice"), TODAY)["kind"] == "notice"


def test_complicated_or_uncertain_items_go_to_review_without_any_explanation():
    cases = [doc(abstract="The court vacated the earlier rule and the agency responds with this statement of policy."),
             doc(abstract="Processing delays and backlogs at service centers are described in this document for the public."),
             doc(abstract="The agency raises the fee for this form for all applicants who file after the start date."),
             doc(abstract=""), doc(doc_type="Rule", effective_on=None, comments_close_on=None),
             doc(doc_type="Strange Type")]
    for c in cases:
        r = ax.explain_policy(c, TODAY)
        assert r["review"] and r["review_reasons"] and "what" not in r and "matters" not in r, c["abstract"][:30]


def test_news_alerts_and_sensitive_releases_are_queued_normal_release_is_explained():
    item = {"id": "n", "title": "USCIS updates a webpage", "url": "https://www.uscis.gov/n", "published": "2026-11-30",
            "summary": ABS, "source": "U.S. Citizenship and Immigration Services (USCIS)", "feed": "news_release"}
    ok = ax.explain_news(item)
    assert not ok["review"] and "not a new law or rule" in ok["what"] and ok["source"]["url"]
    assert ax.explain_news({**item, "feed": "alert"})["review"]
    assert ax.explain_news({**item, "summary": "Offices will be closed because of a system outage today for all visitors."})["review"]


def test_exception_wording_is_flagged_not_rewritten():
    r = ax.explain_policy(doc(abstract=ABS + " Some applicants are exempt in certain cases."), TODAY)
    assert "mention an exception" in r["who"]


def test_api_adds_auto_only_without_a_reviewed_explanation_and_builds_queue():
    import app as web
    client = web.app.test_client()
    docs = client.get("/api/policy").get_json()["documents"]
    assert docs and all(("auto" in d) != bool(d.get("explanation")) for d in docs)
    for d in docs:
        if d.get("auto") and not d["auto"]["review"]:
            assert d["auto"]["source"]["url"] == d["url"] and d["auto"]["generated"] is True
    q = client.get("/api/review-queue").get_json()["queue"]
    assert all(x["url"] and x["reasons"] for x in q)
    assert all("auto" in i for i in client.get("/api/news").get_json()["items"])
