"""
Tests for the November 2026 audit: the four explanation states, the separate
legal-status check, and the rule that AI checks are never presented as a lawyer's review.
No internet is used.
"""

import json
import sys
from pathlib import Path

import pytest

PROJECT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_DIR))

from explanations import check_explanation, load_all, public_view  # noqa: E402
from news import spanish_mismatches  # noqa: E402
from test_explanations import good_item  # noqa: E402

EXPLANATIONS = PROJECT_DIR / "content" / "explanations"
AUDIT_IDS = json.loads((EXPLANATIONS / "audit_2026_11.json").read_text(encoding="utf-8"))["items"]


def lsc(result="confirmed", **over):
    block = {
        "result": result, "checked_on": "2099-01-10", "records_through": "2099-01-09",
        "summary": {"en": "TEST ONLY: invented status.", "es": "SOLO PRUEBA: estado inventado."},
        "sources_checked": ["Federal Register search (test)"],
    }
    if result == "unconfirmed":
        block["uncertain"] = {"en": "Whether an invented court ruled.", "es": "Si un tribunal inventado decidió."}
        block["needed"] = {"en": "The invented docket.", "es": "El expediente inventado."}
    block.update(over)
    return block


# ---------------------------------------------------------------------------
# The four states the website receives
# ---------------------------------------------------------------------------

def test_no_file_is_not_written():
    assert public_view(None) == {"review_status": "not_written", "explanation": None}


@pytest.mark.parametrize("status", ["draft", "awaiting_review"])
def test_unchecked_content_is_never_shown(status):
    item = good_item(review={"status": status, "checked_by": None, "checked_on": None})
    assert public_view(item) == {"review_status": "awaiting_review", "explanation": None}


def test_unconfirmed_legal_status_is_shown_with_warning_state():
    item = good_item(legal_status_check=lsc("unconfirmed"))
    view = public_view(item)
    assert view["review_status"] == "status_unconfirmed" and view["explanation"] is item


def test_unconfirmed_status_is_never_published_if_content_unchecked():
    item = good_item(legal_status_check=lsc("unconfirmed"), review={"status": "awaiting_review", "checked_by": None, "checked_on": None})
    assert public_view(item)["explanation"] is None


@pytest.mark.parametrize("result", ["confirmed", "not_applicable"])
def test_confirmed_status_is_verified(result):
    assert public_view(good_item(legal_status_check=lsc(result)))["review_status"] == "verified"


# ---------------------------------------------------------------------------
# The legal-status block itself
# ---------------------------------------------------------------------------

def test_good_legal_status_block_passes():
    assert check_explanation(good_item(legal_status_check=lsc("unconfirmed"))) == []


@pytest.mark.parametrize("missing", ["uncertain", "needed"])
def test_unconfirmed_must_say_what_is_uncertain_and_needed(missing):
    block = lsc("unconfirmed")
    del block[missing]
    assert any(missing in p for p in check_explanation(good_item(legal_status_check=block)))


def test_legal_status_needs_records_through_date():
    assert any("records_through" in p for p in check_explanation(good_item(legal_status_check=lsc(records_through="recently"))))


def test_legal_status_must_list_what_was_searched():
    assert any("sources_checked" in p for p in check_explanation(good_item(legal_status_check=lsc(sources_checked=[]))))


def test_bad_result_value_is_rejected():
    assert any("result" in p for p in check_explanation(good_item(legal_status_check=lsc("probably"))))


def test_ai_method_only():
    item = good_item()
    item["review"]["method"] = "lawyer"
    assert any("method" in p for p in check_explanation(item))


def test_human_review_needs_a_named_qualified_person():
    assert any("human_legal_review" in p for p in check_explanation(good_item(human_legal_review={"reviewer": "Claude"})))
    ok = {"reviewer": "Test Person", "qualification": "TEST ONLY", "date": "2099-01-10", "notes": ""}
    assert check_explanation(good_item(human_legal_review=ok)) == []


# ---------------------------------------------------------------------------
# The real files from the audit
# ---------------------------------------------------------------------------

def audit_files():
    return [(i, EXPLANATIONS / "policy" / f"{i}.json") for i in AUDIT_IDS]


def test_audit_list_has_38_items():
    assert len(AUDIT_IDS) == 38 and len(set(AUDIT_IDS)) == 38


def test_every_existing_audit_file_is_valid_and_complete():
    explained, problems = load_all(EXPLANATIONS)
    assert problems == [], problems
    for iid, path in audit_files():
        if not path.exists():
            continue  # not written yet: the site says "No plain-language explanation yet"
        item = json.loads(path.read_text(encoding="utf-8"))
        assert iid in explained, iid
        if item["review"]["status"] == "verified":
            assert item.get("legal_status_check"), f"{iid}: audited items need a separate legal-status check"
            assert item["review"].get("method") == "ai_source_check", iid
            assert item.get("human_legal_review") is None, f"{iid}: only a person may record a legal review"


def test_audit_files_have_matching_spanish_numbers():
    fields = ("headline", "what_happened", "simple_terms", "before", "who_affected", "status", "why_it_matters", "time_sensitive_note")
    for iid, path in audit_files():
        if not path.exists():
            continue
        item = json.loads(path.read_text(encoding="utf-8"))
        problems = spanish_mismatches(item, fields)
        for en, es in zip(item["what_changes"]["en"], item["what_changes"]["es"]):
            problems += spanish_mismatches({"c": {"en": en, "es": es}}, ("c",))
        block = item.get("legal_status_check") or {}
        problems += spanish_mismatches(block, ("summary", "uncertain", "needed"))
        assert problems == [], (iid, problems)


def test_unconfirmed_items_do_not_claim_to_be_in_effect():
    words = ("is in effect", "is now in effect", "currently in effect", "is enforceable", "está en vigor", "está vigente")
    for iid, path in audit_files():
        if not path.exists():
            continue
        item = json.loads(path.read_text(encoding="utf-8"))
        if (item.get("legal_status_check") or {}).get("result") != "unconfirmed":
            continue
        text = json.dumps({k: item[k] for k in ("status", "simple_terms", "what_happened", "why_it_matters")}, ensure_ascii=False).lower()
        assert not any(w in text for w in words), iid


def test_audit_sources_are_https_and_official_or_court():
    from news import _is_court
    from explanations import is_official
    for iid, path in audit_files():
        if not path.exists():
            continue
        item = json.loads(path.read_text(encoding="utf-8"))
        for s in item["sources"]:
            assert s["url"].startswith("https://"), (iid, s["url"])
            assert is_official(s["url"]) or _is_court(s["url"]), (iid, s["url"])
