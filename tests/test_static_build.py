"""
Tests for build_static.py, which makes the public GitHub Pages version of NewsLens.
No internet is used: the build reads the saved official data in data/cache/.
"""

import json
import sys
from pathlib import Path

import pytest

PROJECT_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_DIR))

import build_static  # noqa: E402


@pytest.fixture(scope="module")
def site(tmp_path_factory):
    out = tmp_path_factory.mktemp("site")
    build_static.build(out, refresh=False)
    return out


def test_every_data_file_is_built(site):
    for name in build_static.ENDPOINTS:
        path = site / "api" / f"{name}.json"
        assert path.exists(), name
        json.loads(path.read_text(encoding="utf-8"))
    for name in ("index.html", "404.html", ".nojekyll", "static/app.js", "static/style.css",
                 "static/data/processes.json", "static/data/glossary.json", "static/data/disruptions.json",
                 "static/i18n/en.json", "static/i18n/es.json"):
        assert (site / name).exists(), name
    # Language and data files are fetched with relative paths, so they work under /<repository>/ too
    app_js = (site / "static" / "app.js").read_text(encoding="utf-8")
    assert "fetch(`static/i18n/${code}.json`" in app_js and "fetch(`static/data/${n}.json`" in app_js


def test_page_works_from_a_subfolder(site):
    """GitHub Pages serves the site at /<repository>/, so links must be relative."""
    html = (site / "index.html").read_text(encoding="utf-8")
    assert '"/static/' not in html
    assert 'src="static/app.js?v=' in html and 'href="static/style.css?v=' in html
    assert html.index("window.NEWSLENS_STATIC = true") < html.index('src="static/app.js')


def test_library_is_complete(site):
    content = json.loads((site / "api" / "content.json").read_text(encoding="utf-8"))
    assert len(content["books"]) == 9
    assert sum(len(b["chapters"]) for b in content["books"]) == 27
    assert content["problem_count"] == 0


def test_only_verified_explanations_are_published(site):
    status = json.loads((site / "api" / "explanations" / "status.json").read_text(encoding="utf-8"))
    for name in ("bills", "policy"):
        data = json.loads((site / "api" / f"{name}.json").read_text(encoding="utf-8"))
        items = data["bills"] if name == "bills" else data["documents"]
        for item in items:
            key = item.get("key") or item.get("id")
            if item["review_status"] == "verified":
                assert key in status["verified"] and item["explanation"]
            elif item["review_status"] == "status_unconfirmed":
                assert key in status["status_unconfirmed"] and item["explanation"]
                assert item["explanation"]["legal_status_check"]["result"] == "unconfirmed"
            else:
                assert item["explanation"] is None
                assert key not in status["verified"]


def test_no_private_files_published(site):
    names = {p.name for p in site.rglob("*")}
    assert ".env" not in names
    text = "".join(p.read_text(encoding="utf-8", errors="ignore") for p in site.rglob("*") if p.is_file())
    assert "ANTHROPIC_API_KEY" not in text and "sk-ant" not in text
