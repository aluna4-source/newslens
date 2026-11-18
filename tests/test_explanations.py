"""
Tests for the plain-language explanation library (content/explanations/).

They check that every explanation file is complete and bilingual, that only
checked ("verified") explanations reach the website, that explanations don't
just restate the official title, and that each explanation's legal status
matches the official record NewsLens downloaded. No internet is used; the
status checks use the saved official data in data/cache/ when it exists.
"""

import json
import os
import sys
from pathlib import Path

import pytest

PROJECT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_DIR))

from explanations import LANGS, check_explanation, load_all, public_view, restates_title  # noqa: E402

EXPLANATIONS = PROJECT_DIR / "content" / "explanations"
CACHE = PROJECT_DIR / "data" / "cache"


def all_files():
    return sorted((EXPLANATIONS / "bills").glob("*.json")) + sorted((EXPLANATIONS / "policy").glob("*.json"))


def good_item(**overrides):
    item = {
        "id": "2099-00001", "kind": "policy", "legal_kind": "proposed_rule",
        "headline": {"en": "TEST ONLY headline", "es": "Titular SOLO DE PRUEBA"},
        "what_happened": {"en": "An invented agency proposed an invented change for testing only.",
                          "es": "Una agencia inventada propuso un cambio inventado solo para pruebas."},
        "simple_terms": {"en": "This is test text.", "es": "Este es texto de prueba."},
        "before": None,
        "what_changes": {"en": ["One invented change"], "es": ["Un cambio inventado"]},
        "who_affected": {"en": "Nobody; this is a test.", "es": "Nadie; es una prueba."},
        "status": {"en": "Invented proposal.", "es": "Propuesta inventada."},
        "why_it_matters": {"en": "It doesn't.", "es": "No importa."},
        "sources": [{"title": "Example", "publisher": "Example agency", "url": "https://www.federalregister.gov/x",
                     "published": None, "accessed": "2026-11-13", "supports": "test"}],
        "time_sensitive_note": None,
        "review": {"status": "verified", "written_by": "test", "written_on": "2026-11-13",
                   "checked_by": "test", "checked_on": "2026-11-13", "notes": ""},
    }
    item.update(overrides)
    return item


# ---------------------------------------------------------------------------
# The checker itself
# ---------------------------------------------------------------------------

def test_good_item_passes():
    assert check_explanation(good_item(), "2099-00001") == []


def test_checker_catches_missing_spanish():
    item = good_item(simple_terms={"en": "Text only in English.", "es": ""})
    assert any("simple_terms" in p for p in check_explanation(item))


def test_checker_requires_official_source():
    item = good_item(sources=[{"title": "Blog", "url": "https://example.com/post", "accessed": "2026-11-13", "supports": "x"}])
    assert any(".gov" in p for p in check_explanation(item))


def test_checker_requires_matching_change_lists():
    item = good_item(what_changes={"en": ["a", "b"], "es": ["a"]})
    assert any("what_changes" in p for p in check_explanation(item))


def test_verified_needs_a_checker():
    item = good_item(review={"status": "verified", "checked_by": None, "checked_on": None})
    assert any("checked_by" in p for p in check_explanation(item))


def test_bills_need_why_introduced():
    item = good_item(id="119-hr-9999", kind="bill", legal_kind="bill")
    assert any("why_introduced" in p for p in check_explanation(item))


def test_only_verified_explanations_are_shown():
    assert public_view(good_item())["review_status"] == "verified"
    draft = good_item(review={"status": "draft", "checked_by": None, "checked_on": None})
    assert public_view(draft) == {"review_status": "awaiting_review", "explanation": None}
    assert public_view(None) == {"review_status": "not_written", "explanation": None}


def test_restates_title_detection():
    title = "Removal of Automatic Extensions for Certain Employment Authorization Documents"
    assert restates_title("Removal of automatic extensions for certain employment authorization documents.", title)
    assert not restates_title("DHS ended the rule that let some work permits stay valid for up to 540 days "
                              "while a renewal was pending, for renewal requests filed on or after the effective date.", title)


# ---------------------------------------------------------------------------
# The real library
# ---------------------------------------------------------------------------

def test_every_explanation_file_is_valid():
    explained, problems = load_all(EXPLANATIONS)
    assert problems == [], problems
    assert len(explained) == len(all_files())


@pytest.mark.parametrize("path", all_files(), ids=lambda p: p.stem)
def test_explanation_is_substantive(path):
    item = json.loads(path.read_text(encoding="utf-8"))
    for lang in LANGS:
        # Real substance, not a one-liner or just the headline repeated
        assert len(item["what_happened"][lang].split()) >= 20, (path.stem, lang)
        assert item["what_happened"][lang].strip() != item["headline"][lang].strip()
        assert item["simple_terms"][lang].strip() != item["what_happened"][lang].strip()
    # The primary official document must be among the sources
    urls = " ".join(s["url"] for s in item["sources"])
    if item["kind"] == "policy":
        assert item["id"] in urls or "federalregister.gov" in urls, path.stem
    else:
        congress, btype, number = item["id"].split("-")
        assert f"{congress}{btype}{number}" in urls.replace("-", "").lower() or "congress.gov" in urls, path.stem


def _cache(name):
    path = CACHE / f"{name}.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else None


@pytest.mark.parametrize("path", sorted((EXPLANATIONS / "bills").glob("*.json")), ids=lambda p: p.stem)
def test_bill_explanation_matches_official_status(path):
    """Never call a bill a law unless the official record lists a Public Law number."""
    item = json.loads(path.read_text(encoding="utf-8"))
    data = _cache("bills")
    if not data:
        pytest.skip("no saved official bill data")
    bill = next((b for b in data["bills"] if b["key"] == item["id"]), None)
    if bill is None:
        pytest.skip("bill not in saved data")
    is_law = bool(bill["laws"])
    assert (item["legal_kind"] == "enacted_law") == is_law, f"{item['id']}: legal_kind {item['legal_kind']} vs laws {bill['laws']}"
    assert bill["title"] and not restates_title(item["what_happened"]["en"], bill["title"])


FR_TYPES = {"proposed_rule": {"Proposed Rule"}, "final_rule": {"Rule"}, "interim_final_rule": {"Rule"},
            "presidential_action": {"Presidential Document"}, "notice": {"Notice"}}
# The Federal Register files some documents under "Proposed Rule" although they propose
# nothing (a denial of rulemaking petitions, a withdrawal of proposals). Labeling those
# "Proposed rule · not in effect" would mislead, so they may use "notice" instead.
FILED_AS_PROPOSED_BUT_PROPOSE_NOTHING = {"2026-19642", "2025-17526"}


@pytest.mark.parametrize("path", sorted((EXPLANATIONS / "policy").glob("*.json")), ids=lambda p: p.stem)
def test_policy_explanation_matches_federal_register_type(path):
    item = json.loads(path.read_text(encoding="utf-8"))
    data = _cache("policy")
    if not data:
        pytest.skip("no saved Federal Register data")
    doc = next((d for d in data["documents"] if d["id"] == item["id"]), None)
    if doc is None:
        pytest.skip("document not in the current download")
    allowed = FR_TYPES[item["legal_kind"]] | ({"Proposed Rule"} if item["id"] in FILED_AS_PROPOSED_BUT_PROPOSE_NOTHING else set())
    assert doc["doc_type"] in allowed, f"{item['id']}: {item['legal_kind']} vs {doc['doc_type']}"
    assert not restates_title(item["what_happened"]["en"], doc["title"])


# ---------------------------------------------------------------------------
# Website endpoints
# ---------------------------------------------------------------------------

@pytest.fixture
def web(tmp_path, monkeypatch):
    import app as app_module
    from sources import DataStore
    store = DataStore(tmp_path / "cache", PROJECT_DIR / "content" / "bills" / "watchlist.json")
    expl = tmp_path / "explanations"
    (expl / "bills").mkdir(parents=True)
    (expl / "policy").mkdir(parents=True)
    monkeypatch.setattr(app_module, "data_store", store)
    monkeypatch.setattr(app_module, "AUTO_REFRESH", False)
    monkeypatch.setattr(app_module, "EXPLANATIONS_DIR", expl)
    app_module.app.config["TESTING"] = True
    return app_module.app.test_client(), store, expl


def test_policy_endpoint_attaches_only_verified_explanations(web):
    client, store, expl = web
    store._write("policy", {"fetched_at": "2026-11-13T12:00:00+00:00", "documents": [
        {"id": "2099-00001", "title": "TEST ONLY doc 1", "doc_type": "Proposed Rule", "category": "agency_rule"},
        {"id": "2099-00002", "title": "TEST ONLY doc 2", "doc_type": "Rule", "category": "agency_rule"},
        {"id": "2099-00003", "title": "TEST ONLY doc 3", "doc_type": "Rule", "category": "agency_rule"}]})
    (expl / "policy" / "2099-00001.json").write_text(json.dumps(good_item()), encoding="utf-8")
    draft = good_item(id="2099-00002", review={"status": "draft", "checked_by": None, "checked_on": None})
    (expl / "policy" / "2099-00002.json").write_text(json.dumps(draft), encoding="utf-8")
    docs = {d["id"]: d for d in client.get("/api/policy").get_json()["documents"]}
    assert docs["2099-00001"]["review_status"] == "verified" and docs["2099-00001"]["explanation"]["headline"]["en"]
    assert docs["2099-00002"]["review_status"] == "awaiting_review" and docs["2099-00002"]["explanation"] is None
    assert docs["2099-00003"]["review_status"] == "not_written" and docs["2099-00003"]["explanation"] is None


def test_explanations_status_endpoint(web):
    client, _, expl = web
    (expl / "policy" / "2099-00001.json").write_text(json.dumps(good_item()), encoding="utf-8")
    data = client.get("/api/explanations/status").get_json()
    assert data["verified"] == ["2099-00001"] and data["problems"] == []
