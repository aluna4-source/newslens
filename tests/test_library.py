"""
Tests for the no-cost "Claude Code import" mode: the article library, the
summary-file checks, the checker script, and the website endpoints.

All tests use a temporary folder, never your real articles/ or summaries/,
and never contact any AI service. The sample text is an invented test passage.
"""

import json
import os
import sys

import pytest

PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, PROJECT_DIR)
sys.path.insert(0, os.path.join(PROJECT_DIR, "tools"))

import check_summary  # noqa: E402
from library import Library, LibraryError, validate_summary  # noqa: E402

ARTICLE = (
    "TEST PASSAGE (invented for automated testing, not a real event). "
    "The Riverside town council voted 5-2 on Tuesday to extend library hours, "
    "according to the council’s published minutes. Council member Dana Ortiz said the change "
    "“will help students who work after school.” Two members opposed the plan, citing its "
    "estimated cost of $40,000 per year. The new hours are expected to begin in March."
)


def good_summary(article_id="a1"):
    return {
        "schema_version": 1,
        "article_id": article_id,
        "generated_by": {"tool": "Claude Code", "model": "test-model", "date": "2026-11-12",
                         "prompt_version": "v1"},
        "article_language": "en",
        "summary_en": "The council voted to extend library hours.",
        "summary_es": "El concejo votó para ampliar el horario de la biblioteca.",
        "key_points": [
            {"point_en": "The vote was 5-2.", "point_es": "La votación fue 5-2.",
             "supporting_quote": "voted 5-2 on Tuesday to extend library hours"},
            {"point_en": "Ortiz supports it.", "point_es": "Ortiz lo apoya.",
             "supporting_quote": "said the change \"will help students who work after school.\""},
            {"point_en": "Invented point.", "point_es": "Punto inventado.",
             "supporting_quote": "the library will close on weekends"},
        ],
        "ai_notes": [],
    }


@pytest.fixture
def lib(tmp_path):
    return Library(tmp_path)


def write_summary(lib, article_id, data):
    lib.summaries_dir.mkdir(parents=True, exist_ok=True)
    text = data if isinstance(data, str) else json.dumps(data)
    (lib.summaries_dir / f"{article_id}.json").write_text(text, encoding="utf-8")


# ---------------------------------------------------------------------------
# Library
# ---------------------------------------------------------------------------

class TestLibrary:
    def test_add_article_assigns_ids_and_checksum(self, lib):
        first = lib.add_article("Headline one", "Test", ARTICLE)
        second = lib.add_article("Headline two", "", ARTICLE)
        assert (first["id"], second["id"]) == ("a1", "a2")
        saved = json.loads((lib.articles_dir / "a1.json").read_text(encoding="utf-8"))
        assert saved["text"] == ARTICLE and len(saved["sha256"]) == 64

    def test_add_article_validates_input(self, lib):
        with pytest.raises(LibraryError):
            lib.add_article("", "", "too short")
        assert not lib.articles_dir.exists() or not list(lib.articles_dir.iterdir())

    def test_waiting_until_summary_exists(self, lib):
        lib.add_article("H", "", ARTICLE)
        assert lib.view("a1")["status"] == "waiting"

    def test_ready_summary_checks_quotes_against_original(self, lib):
        lib.add_article("H", "", ARTICLE)
        write_summary(lib, "a1", good_summary())
        view = lib.view("a1")
        assert view["status"] == "ready"
        assert [kp["quote_status"] for kp in view["key_points"]] == ["found", "found", "not_found"]
        assert (view["quotes_found"], view["quotes_total"]) == (2, 3)
        assert view["generated_by"]["model"] == "test-model"

    def test_changed_article_is_detected(self, lib):
        lib.add_article("H", "", ARTICLE)
        path = lib.articles_dir / "a1.json"
        data = json.loads(path.read_text(encoding="utf-8"))
        data["text"] = data["text"].replace("5-2", "6-1")
        path.write_text(json.dumps(data), encoding="utf-8")
        assert lib.view("a1")["article_changed"] is True

    def test_unchanged_article_is_not_flagged(self, lib):
        lib.add_article("H", "", ARTICLE)
        assert lib.view("a1")["article_changed"] is False

    def test_broken_json_summary(self, lib):
        lib.add_article("H", "", ARTICLE)
        write_summary(lib, "a1", "{ not valid json")
        view = lib.view("a1")
        assert view["status"] == "invalid"
        assert "not valid JSON" in view["problems"][0]

    def test_summary_with_missing_fields(self, lib):
        lib.add_article("H", "", ARTICLE)
        bad = good_summary()
        del bad["summary_es"]
        bad["generated_by"].pop("model")
        write_summary(lib, "a1", bad)
        view = lib.view("a1")
        assert view["status"] == "invalid"
        assert any("summary_es" in p for p in view["problems"])
        assert any("generated_by.model" in p for p in view["problems"])

    def test_delete_removes_article_and_summary(self, lib):
        lib.add_article("H", "", ARTICLE)
        write_summary(lib, "a1", good_summary())
        lib.delete_article("a1")
        assert not (lib.articles_dir / "a1.json").exists()
        assert not (lib.summaries_dir / "a1.json").exists()

    @pytest.mark.parametrize("bad_id", ["../app", "a0", "b1", "a1.json", "", "a1/../../x"])
    def test_unsafe_ids_rejected(self, lib, bad_id):
        with pytest.raises(LibraryError):
            lib.view(bad_id)

    def test_list_articles(self, lib):
        lib.add_article("First", "", ARTICLE)
        lib.add_article("Second", "", ARTICLE)
        write_summary(lib, "a2", good_summary("a2"))
        items = lib.list_articles()
        assert [(i["id"], i["status"]) for i in items] == [("a1", "waiting"), ("a2", "ready")]
        assert "article" not in items[0]  # the full text isn't sent in the list


class TestValidateSummary:
    def test_good_summary_has_no_problems(self):
        assert validate_summary(good_summary(), "a1") == []

    def test_wrong_article_id(self):
        assert any("article_id" in p for p in validate_summary(good_summary("a2"), "a1"))

    def test_not_an_object(self):
        assert validate_summary(["list"], "a1")

    def test_bad_language_and_empty_key_points(self):
        bad = good_summary()
        bad["article_language"] = "fr"
        bad["key_points"] = []
        problems = validate_summary(bad, "a1")
        assert any("article_language" in p for p in problems)
        assert any("key_points" in p for p in problems)


# ---------------------------------------------------------------------------
# Checker script
# ---------------------------------------------------------------------------

class TestCheckScript:
    def test_reports_quotes(self, tmp_path, capsys):
        lib = Library(tmp_path)
        lib.add_article("H", "", ARTICLE)
        write_summary(lib, "a1", good_summary())
        assert check_summary.main(["a1"], base_dir=tmp_path) == 0
        out = capsys.readouterr().out
        assert "Quotes found: 2 of 3" in out
        assert "NOT FOUND" in out

    def test_reports_missing_summary(self, tmp_path, capsys):
        Library(tmp_path).add_article("H", "", ARTICLE)
        assert check_summary.main(["a1"], base_dir=tmp_path) == 1
        assert "No summary file yet" in capsys.readouterr().out

    def test_usage_message(self, tmp_path, capsys):
        assert check_summary.main([], base_dir=tmp_path) == 2


# ---------------------------------------------------------------------------
# Website endpoints (import mode)
# ---------------------------------------------------------------------------

# Website-route tests for the Version 1 article tool were removed in Version 2;
# the originals are kept in backup/v1.1-article-summarizer/tests/.
