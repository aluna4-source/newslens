"""Independent news feed (The Guardian public RSS) and the 'News About Your Application' section."""
import json
from pathlib import Path

import app as newslens
import sources

PROJECT = Path(__file__).resolve().parent.parent
RSS = b"""<?xml version="1.0"?><rss version="2.0"><channel><title>t</title>
<item><title>Visa rules change for students</title><link>https://www.theguardian.com/us-news/2026/dec/01/visa-rules</link>
<pubDate>Mon, 01 Dec 2026 10:00:00 GMT</pubDate><description>&lt;p&gt;A short summary.&lt;/p&gt;</description></item>
<item><title>An opinion column</title><link>https://www.theguardian.com/commentisfree/2026/dec/01/opinion</link>
<pubDate>Mon, 01 Dec 2026 11:00:00 GMT</pubDate><description>Opinion</description></item>
<item><title>A video</title><link>http://insecure.example/video</link><pubDate>Mon, 01 Dec 2026 11:00:00 GMT</pubDate></item>
</channel></rss>"""


def test_press_feed_keeps_news_only(monkeypatch):
    monkeypatch.setattr(sources, "_get", lambda url, accept="*/*": RSS)
    items = sources.fetch_press()
    assert [i["title"] for i in items] == ["Visa rules change for students"]
    assert items[0]["feed"] == "press" and items[0]["source"] == "The Guardian" and items[0]["summary"] == "A short summary."


def test_press_endpoint_and_refresh_are_wired(tmp_path):
    store = sources.DataStore(tmp_path, tmp_path / "w.json")
    store._write("press", {"fetched_at": "2026-12-02T00:00:00+00:00", "items": [{"id": "x", "title": "T", "url": "https://e.com/a", "published": "2026-12-01"}]})
    assert store.read("press")["items"][0]["id"] == "x"
    assert hasattr(store, "refresh_press")
    client = newslens.app.test_client()
    assert client.get("/api/press").status_code == 200
    assert client.post("/api/refresh/nonsense").status_code == 404
    assert "press" in (PROJECT / "build_static.py").read_text()


def test_news_section_is_above_processing_times_and_uses_all_processes():
    js = (PROJECT / "static" / "app.js").read_text(encoding="utf-8")
    assert js.index('id="na-title"') < js.index('id="pt-title"')
    for fn in ("function newsMatch", "function newsFor", "function renderNewsFor"):
        assert fn in js
    procs = json.loads((PROJECT / "static" / "data" / "processes.json").read_text())["processes"]
    assert len(procs) == 96 and all(p["group"] in js.split("const NA_TOPICS")[1][:2500] or p["group"] in ("diplomatic", "other", "visitor") for p in procs)
