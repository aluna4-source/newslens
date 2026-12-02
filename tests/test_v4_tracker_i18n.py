"""Version 4 (Phase 1): process tracker data, Explain It Simply glossary, 12 languages, privacy."""
import json
import re
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
STATIC = ROOT / "static"
sys.path.insert(0, str(ROOT / "tools"))
import check_translation  # noqa: E402

PROC = json.loads((STATIC / "data" / "processes.json").read_text(encoding="utf-8"))
GLOSS = json.loads((STATIC / "data" / "glossary.json").read_text(encoding="utf-8"))
DIS = json.loads((STATIC / "data" / "disruptions.json").read_text(encoding="utf-8"))
EN = json.loads((STATIC / "i18n" / "en.json").read_text(encoding="utf-8"))["strings"]
APP_JS = (STATIC / "app.js").read_text(encoding="utf-8")
INDEX = (ROOT / "templates" / "index.html").read_text(encoding="utf-8")
LANGS = ["en", "zh", "hi", "es", "ar", "fr", "bn", "pt", "id", "ur", "ru", "de"]


# ---------- Process catalog ----------
def test_catalog_covers_every_requested_group_and_kind():
    assert len(PROC["processes"]) >= 90
    assert set(PROC["groups"]) == {"visitor", "student", "work", "family", "employment_gc", "greencard", "citizenship", "humanitarian", "diplomatic", "other"}
    kinds = {p["kind"] for p in PROC["processes"]}
    # Visas, petitions, applications, statuses, programs, court processes, and steps are kept apart.
    assert {"nonimmigrant_visa", "immigrant_visa", "petition", "application", "status", "program", "proceeding", "step", "request"} <= kinds


@pytest.mark.parametrize("code", ["B-1", "B-2", "B-1/B-2", "C", "F-1", "F-2", "M-1", "M-2", "J-1", "J-2", "H-1B", "H-1B1", "H-2A", "H-2B",
                                  "H-3", "H-4", "L-1A", "L-1B", "L-2", "O-1", "O-2", "O-3", "P-1", "P-2", "P-3", "P-4", "Q-1", "R-1", "R-2",
                                  "TN", "TD", "E-1", "E-2", "E-3", "K-1", "K-2", "K-3", "K-4", "CR-1", "IR-1", "IR-2", "IR-5", "F1", "F2A",
                                  "F2B", "F3", "F4", "EB-1", "EB-2", "EB-2 NIW", "EB-3", "EB-4", "EB-5", "N-400", "N-600", "N-600K", "N-565",
                                  "I-589", "I-821D", "I-821", "I-918", "I-914", "I-765"])
def test_requested_categories_are_present(code):
    assert any(p["code"] == code for p in PROC["processes"]), code


def test_every_process_is_complete_and_has_text():
    stages = {s for tl in PROC["timelines"].values() for s in tl}
    for p in PROC["processes"]:
        assert p["group"] in PROC["groups"] and p["kind"] in PROC["kinds"]
        assert p["timeline"] in PROC["timelines"]
        assert set(p["fields"]) <= {"office", "consulate", "priority", "chargeability", "location"}, p["id"]
        for agency in p["agency"]:
            assert agency in PROC["agency_tools"], (p["id"], agency)
        assert EN.get(f"proc.{p['id']}.name") and EN.get(f"proc.{p['id']}.desc"), p["id"]
    for s in stages:
        assert EN.get(f"stage.{s}"), s
    assert set(PROC["optional_stages"]) <= stages


def test_tracker_never_asks_for_identifying_numbers():
    fields = {f for p in PROC["processes"] for f in p["fields"]}
    forbidden = re.compile(r"receipt|a-?number|alien|passport|ssn|social|name|email|phone|address", re.I)
    assert not [f for f in fields if forbidden.search(f)]
    # The tracker's own form only uses these field names (plus who / form / filing date / citizenship / official estimate)
    names = set(re.findall(r'name="([a-zA-Z]+)"', APP_JS))
    assert not [n for n in names if forbidden.search(n)], names


def test_official_tools_use_https_government_sites():
    for key, url in PROC["tools"].items():
        assert url.startswith("https://"), key
        assert re.match(r"https://([a-z0-9-]+\.)*(uscis\.gov|state\.gov|cbp\.gov|justice\.gov|dol\.gov)/", url), url
        assert EN.get(f"tool.{key}") and EN.get(f"tool.{key}.help"), key
    for url in ("https://egov.uscis.gov/processing-times", "https://egov.uscis.gov/casestatus/", "https://ceac.state.gov/",
                "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html",
                "https://travel.state.gov/content/travel/en/us-visas/immigrate/nvc-timeframes.html",
                "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/iv-wait-times.html",
                "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/all-visa-categories.html"):
        assert url in PROC["tools"].values(), url


# ---------- Glossary (Explain It Simply) ----------
def test_glossary_entries_have_all_parts_and_sources():
    ids = {g["id"] for g in GLOSS["terms"]}
    assert len(ids) >= 70
    for g in GLOSS["terms"]:
        for part in ("term", "aliases", "meaning", "how", "example", "why"):
            assert EN.get(f"gl.{g['id']}.{part}"), (g["id"], part)
        assert g["sources"], g["id"]
        for s in g["sources"]:
            assert GLOSS["sources"][s]["url"].startswith("https://"), s
        assert set(g["related"]) <= ids
    for word in ("congress", "senate", "house", "bill", "law", "uscis", "asylum", "green_card", "deportation", "priority_date",
                 "administrative_processing", "bill_passes_house", "delays"):
        assert word in ids, word
    assert set(GLOSS["popular"]) <= ids


def test_glossary_chapter_links_exist():
    from app import app
    books = app.test_client().get("/api/content").get_json()["books"]
    keys = {f"{b['id']}/{c['id']}" for b in books for c in b["chapters"]}
    for g in GLOSS["terms"]:
        assert set(g["chapters"]) <= keys, g["id"]


def test_simple_language_is_short():
    # The default explanations use short sentences (about 4th-5th grade); flag anything very long.
    long = []
    for key, text in EN.items():
        if key.startswith("gl.") and key.endswith((".meaning", ".how", ".example", ".why")):
            for sentence in re.split(r"(?<=[.!?])\s+", text):
                if len(sentence.split()) > 34:
                    long.append((key, len(sentence.split())))
    assert not long, long


# ---------- Disruptions ----------
def test_disruptions_are_sourced_and_checked():
    for d in DIS["items"]:
        assert d["source"]["url"].startswith("https://") and d["source"]["official"] is True
        assert re.match(r"\d{4}-\d{2}-\d{2}$", d["checked_on"]) and d["checked_by"]
        for part in ("title", "what", "when", "categories", "who", "effect"):
            assert EN.get(f"dis.{d['id']}.{part}") or d.get("text", {}).get("en", {}).get(part), (d["id"], part)


def test_disruption_match_rules_name_real_processes():
    cat = json.loads((STATIC / "data" / "processes.json").read_text(encoding="utf-8"))
    ids = {p["id"] for p in cat["processes"]}
    for d in DIS["items"]:
        m = d["match"]
        assert set(m.get("processes", [])) <= ids, d["id"]
        assert set(m.get("kinds", [])) <= set(cat["kinds"]), d["id"]
        assert set(m.get("groups", [])) <= set(cat["groups"]), d["id"]
    assert "disruptionAppliesTo" in APP_JS


def test_no_verified_explanation_sentence_is_exact():
    assert EN["tier.none"] == ("No verified explanation for your specific delay is currently available. "
                               "The following developments may provide relevant context.")


# ---------- Languages ----------
def test_language_list_matches_requirement():
    for code in LANGS:
        assert f'code: "{code}"' in APP_JS, code
    for native in ("简体中文", "हिन्दी", "Español", "العربية", "Français", "বাংলা", "Português", "Bahasa Indonesia", "اردو", "Русский", "Deutsch"):
        assert native in APP_JS
    assert 'code: "ar", name: "العربية", en: "Arabic", locale: "ar", dir: "rtl"' in APP_JS
    assert 'dir: "rtl"' in APP_JS.split('code: "ur"')[1].split("}")[0]


@pytest.mark.parametrize("code", LANGS)
def test_translation_files_keep_legal_identifiers(code):
    """Every translated string keeps placeholders, form numbers, visa codes and numbers."""
    problems = [p for p in check_translation.check(code) if "missing or empty" not in p and "search.suggest" not in p]
    assert problems == [], problems[:10]


@pytest.mark.parametrize("code", LANGS)
def test_finished_languages_are_complete(code):
    """A language marked complete must have every string (unfinished ones fall back to English)."""
    meta = json.loads((STATIC / "i18n" / f"{code}.json").read_text(encoding="utf-8"))["_meta"]
    if code != "en" and not meta.get("complete"):
        pytest.skip(f"{code} interface translation still in progress (see PROGRESS.md)")
    assert check_translation.check(code) == []


@pytest.mark.parametrize("code", [c for c in LANGS if c != "en"])
def test_translations_are_labeled_honestly(code):
    meta = json.loads((STATIC / "i18n" / f"{code}.json").read_text(encoding="utf-8"))["_meta"]
    assert meta["status"] in {"machine_unreviewed", "ai_written_unreviewed"}
    assert "review" in meta["note"].lower()


def test_every_key_used_in_code_exists_in_english():
    used = set(re.findall(r'\bt\("([a-zA-Z0-9_.\-]+)"', APP_JS)) | set(re.findall(r'data-i18n(?:-label)?="([a-zA-Z0-9_.\-]+)"', INDEX))
    assert not sorted(k for k in used if k not in EN)


# ---------- Privacy ----------
def test_page_loads_nothing_from_other_sites():
    assert not re.search(r'<script[^>]+src="https?://', INDEX)
    assert not re.search(r'<link[^>]+href="https?://', INDEX)
    assert "googletagmanager" not in INDEX + APP_JS and "analytics" not in INDEX.lower()
    assert "document.cookie" not in APP_JS


def test_app_only_fetches_its_own_files():
    fetches = re.findall(r"fetch\(([^,)]+)", APP_JS)
    for f in fetches:
        assert "http" not in f, f
    # Searches and Explain It Simply questions are never put in the address bar
    assert "history.replaceState(null, \"\", `#/search" not in APP_JS


def test_private_mode_and_clear_data_exist():
    assert "privateMode" in APP_JS and 'sessionStorage.getItem("newslens.private")' in APP_JS
    assert "function clearMyData()" in APP_JS and 'localStorage.removeItem(STORE_KEY)' in APP_JS
    assert 'data-action="clear-all"' in INDEX and 'data-action="private-toggle"' in INDEX


def test_server_does_not_log_every_request():
    import logging
    import app  # noqa: F401
    assert logging.getLogger("werkzeug").level >= logging.WARNING


# ---------- Phase 2: long content translations ----------
import content_translation  # noqa: E402


def test_content_translation_rules():
    p = content_translation.problem
    assert p("File Form I-589 within 1 year.", "Déposez le formulaire I-589 dans un délai de 1 an.") == ""
    assert "identifiers" in p("File Form I-589.", "Déposez le formulaire.")
    assert p("Within 90 days.", "Dans les 30 jours.") == "numbers differ"
    assert p(["a", "b"], ["x"]) == "paragraph count differs"
    assert p("Text", "") == "empty"


def test_content_units_cover_library_explanations_and_news():
    units = content_translation.source_units()
    assert len([u for u in units["library"] if u != "_topics"]) == 9
    assert sum(1 for u in units["explanations"]) >= 65
    paths = [p for u in units["library"].values() for p in u]
    assert any(p.endswith("levels.simple") for p in paths) and any(p.endswith("levels.detailed") for p in paths)


@pytest.mark.parametrize("code", content_translation.LANGS)
def test_stored_content_translations_are_valid(code):
    """Every merged translation still matches a current English field and keeps identifiers and numbers."""
    assert content_translation.check(code) == []


def test_new_news_edition_flows_through_translation_pipeline(tmp_path, monkeypatch):
    """End to end: a newly published edition is detected, chunked, translated, checked, merged, and stored
    in the per-language file the website loads; bad translations are rejected."""
    ctr = content_translation
    monkeypatch.setattr(ctr, "STORE", tmp_path / "store")
    monkeypatch.setattr(ctr, "TODO", tmp_path / "todo")
    units = {"library": {}, "explanations": {},
             "news": {"2026-12-02": {"stories.0.headline": "USCIS updates Form I-130 filing addresses",
                                     "stories.0.what_happened": "On December 1, 2026, USCIS said 2 offices will accept Form I-130."}}}
    monkeypatch.setattr(ctr, "source_units", lambda: units)
    # 1. the new edition is found automatically
    assert set(ctr.missing("fr", units)["news"]) == {"2026-12-02|stories.0.headline", "2026-12-02|stories.0.what_happened"}
    ctr.todo("fr", "news")
    todo_files = list((tmp_path / "todo" / "fr").glob("news-*.todo.json"))
    assert len(todo_files) == 1
    # 2. a translator writes the .out.json (one value deliberately loses the form number)
    out = todo_files[0].with_name(todo_files[0].name.replace(".todo.", ".out."))
    out.write_text(json.dumps({
        "2026-12-02|stories.0.headline": "L'USCIS met à jour les adresses de dépôt du formulaire I-130",
        "2026-12-02|stories.0.what_happened": "Le 1 décembre 2026, l'USCIS a dit que 2 bureaux accepteront le formulaire.",
    }, ensure_ascii=False), encoding="utf-8")
    ctr.merge("fr")
    store = json.loads((tmp_path / "store" / "fr" / "news.json").read_text(encoding="utf-8"))
    assert store["2026-12-02"] == {"stories.0.headline": "L'USCIS met à jour les adresses de dépôt du formulaire I-130"}
    assert store["_meta"]["status"] == "machine_unreviewed"
    # 3. the rejected value is still missing, so it is handed out again
    assert list(ctr.missing("fr", units)["news"]) == ["2026-12-02|stories.0.what_happened"]


# Completeness is checked item by item against the SOURCE content (every news story, every chapter at every
# reading level, every legal explanation field), never against the generated to-do files.
# Set to True once every language is finished: from then on, any untranslated item fails the tests.
REQUIRE_ALL_CONTENT_TRANSLATED = False


@pytest.mark.parametrize("code", content_translation.LANGS)
@pytest.mark.parametrize("part", content_translation.PARTS)
def test_content_marked_complete_really_is_complete(code, part):
    meta = content_translation.load_store(code, part).get("_meta", {})
    if not (meta.get("complete") or REQUIRE_ALL_CONTENT_TRANSLATED):
        pytest.skip(f"{code} {part} still in progress (see PROGRESS.md)")
    assert content_translation.gaps(code, part) == []


def test_explain_none_state_only_suggests_never_answers():
    assert "explainSearch(q, 1, 14)" in APP_JS  # weak matches become links, not an answer
    for id_ in ("backlog", "appeal", "processing_time", "federal_court"):
        assert f'"{id_}"' in APP_JS.split("const LINKABLE")[1].split("];")[0]


def test_privacy_no_third_party_loads_and_links_hide_referrer():
    html = (ROOT / "templates" / "index.html").read_text(encoding="utf-8")
    assert 'name="referrer" content="no-referrer"' in html
    # nothing is loaded from another company (scripts, styles, images, fonts, frames)
    assert not re.search(r'<(?:script|link|img|iframe)[^>]+(?:src|href)="https?://', html)
    css = (STATIC / "style.css").read_text(encoding="utf-8")
    assert "http://" not in css and "https://" not in css.replace("https://www.w3.org", "")
    for m in re.finditer(r'target="_blank"[^>]*', APP_JS):
        assert "noopener noreferrer" in m.group(0), m.group(0)[:80]
    for banned in ("sendBeacon", "gtag(", "ga(", "analytics", "XMLHttpRequest", "document.cookie"):
        assert banned not in APP_JS, banned


def test_every_disruption_has_the_required_facts():
    cat = json.loads((STATIC / "data" / "processes.json").read_text(encoding="utf-8"))
    countries = set(re.search(r'const COUNTRIES = \(([^)]*)\)', APP_JS).group(1).replace('"', " ").replace("+", " ").split())
    timelines = {p["timeline"] for p in cat["processes"]}
    assert len({d["id"] for d in DIS["items"]}) == len(DIS["items"])
    for d in DIS["items"]:
        assert d.get("status", "ongoing") in ("ongoing", "uncertain", "resolved"), d["id"]
        assert d["agency"] and d["published"] and d["checked_by"]
        for s in [d["source"], *d.get("more_sources", [])]:
            assert s["official"] is True and re.match(r"https://[a-z.]*(?:gov)/", s["url"]), (d["id"], s["url"])
        m = d["match"]
        assert set(m.get("timelines", [])) <= timelines, d["id"]
        assert set(m.get("countries", [])) <= countries, (d["id"], set(m.get("countries", [])) - countries)
        for part in ("what", "when", "categories", "who", "effect", "status"):
            txt = d.get("text", {}).get("en", {}).get(part)
            if txt is None:
                continue  # older items keep their text in the language files
            assert 20 < len(txt) < 1500, (d["id"], part)
            assert "caused your delay" not in txt.lower() and "is the reason for your" not in txt.lower().replace("does not prove that it is the reason for your", "")
        if d.get("status") in ("uncertain", "resolved"):
            assert d.get("text", {}).get("en", {}).get("status"), d["id"]


def test_disruptions_have_nature_check_level_and_review_date():
    natures = {"processing_delay", "decision_hold", "policy_restriction", "added_requirement", "service_interruption", "policy_change"}
    levels = {"ai_single_check", "ai_second_check", "human_verified"}
    for d in DIS["items"]:
        assert d["nature"] in natures and d["verification_level"] in levels, d["id"]
        assert d["review_due"] > d["checked_on"] and d["rechecked_on"] and d["recheck_note"], d["id"]
        # a single AI check must never be described as independent or human verification
        if d["verification_level"] == "ai_single_check":
            assert "no second reviewer" in d["checked_by"], d["id"]
    for key in ("reviewOverdue", "NATURE", "tpl.notConfirmedEffect", "tpl.level."):
        assert key in APP_JS


def test_build_report_flags_overdue_and_ai_only_entries():
    import build_static
    from datetime import date
    out = build_static.disruption_review_report(date(2027, 6, 1))
    assert any("REVIEW OVERDUE" in x for x in out)
    soon = build_static.disruption_review_report(date(2026, 12, 5))
    assert any("review due" in x for x in soon) and any("not checked by a person" in x for x in soon)


# ---------- Reusable multilingual explanation templates (tpl.*) ----------
def _strings(code):
    return json.loads((STATIC / "i18n" / f"{code}.json").read_text(encoding="utf-8"))["strings"]


def test_templates_exist_in_all_12_languages_and_keep_placeholders():
    en = {k: v for k, v in _strings("en").items() if k.startswith("tpl.")}
    assert len(en) >= 40
    for code in LANGS:
        got = _strings(code)
        for k, v in en.items():
            assert got.get(k), (code, k)
            assert sorted(re.findall(r"\{[a-zA-Z]+\}", got[k])) == sorted(re.findall(r"\{[a-zA-Z]+\}", v)), (code, k)
    # the automatic label must say, in every language, that a person has not checked it
    for code in LANGS:
        assert _strings(code)["tpl.autoLabel"] != en["tpl.autoLabel"] or code == "en"


def test_every_template_is_used_by_the_app_and_nothing_is_hardcoded_english_in_autonote():
    used = set(re.findall(r'tpl\.[A-Za-z_.]+', APP_JS))
    en = {k for k in _strings("en") if k.startswith("tpl.")}
    covered = {k for k in en if k in used or any(u.endswith(".") and k.startswith(u) for u in used)}
    assert en - covered <= set(), en - covered
    body = APP_JS.split("function autoNote")[1].split("// Automatic notes (rules")[0]
    assert "chk.auto" in body and "chk.ai" in body and "tpl.sourceEnglish" in body and "tpl.review" in body


def test_auto_explanations_carry_copied_facts_only():
    import autoexplain as ax
    r = ax.explain_policy({"id": "x", "title": "Rule for Form I-765", "doc_type": "Proposed Rule", "agencies": ["Homeland Security Department"],
                           "abstract": "The agency explains the work permit form I-765 and who should use it when they apply.",
                           "publication_date": "2026-11-20", "comments_close_on": "2026-12-20", "url": "https://www.federalregister.gov/d/x"})
    assert "I-765" in r["facts"]["named"] and r["facts"]["comments_close"] == "2026-12-20" and r["facts"]["agencies"]
    assert ax.explain_policy({"id": "y", "doc_type": "Rule"})["review"] is True
