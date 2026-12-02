"""
Builds the public GitHub Pages version of NewsLens into a folder (default: _site/).

GitHub Pages can only serve files; it can't run the Flask server. So this script
runs the real NewsLens server code once, asks it for every piece of data the
website uses, and saves each answer as a file:

    _site/index.html                    the page (asset links made relative)
    _site/static/                       app.js and style.css, unchanged
    _site/api/content.json              the library (same as /api/content)
    _site/api/bills.json                bills, with verified explanations only
    _site/api/policy.json               Federal Register documents, same rule
    _site/api/news.json                 USCIS news releases
    _site/api/explanations/status.json  which explanations are verified

Because the same server code produces the files, the public site shows exactly
what the local site shows (for example, unverified explanations stay hidden).

Usage:
    .venv/bin/python build_static.py             # use the saved official data
    .venv/bin/python build_static.py --refresh   # download fresh official data first

The GitHub Actions workflow (.github/workflows/pages.yml) runs it with --refresh
on every push and twice a day, so the public site stays current on its own.
"""

from __future__ import annotations

import argparse
import json
import os
import shutil
import sys
import time
from pathlib import Path

PROJECT_DIR = Path(__file__).resolve().parent
ENDPOINTS = {
    "content": "/api/content",
    "bills": "/api/bills",
    "policy": "/api/policy",
    "news": "/api/news",
    "press": "/api/press",
    "daily-news": "/api/daily-news",
    "explanations/status": "/api/explanations/status",
    "review-queue": "/api/review-queue",
}
STATIC_FLAG = "<script>window.NEWSLENS_STATIC = true;</script>"


def build(out_dir: Path, refresh: bool = False) -> dict:
    # Never start background downloads while building; refreshing is done below.
    os.environ["NEWSLENS_OFFLINE"] = "1"
    sys.path.insert(0, str(PROJECT_DIR))
    import app as web

    web.AUTO_REFRESH = False
    if refresh:
        for name in ("bills", "policy", "news", "press"):
            try:
                getattr(web.data_store, f"refresh_{name}")()
                print(f"Downloaded fresh official data: {name}")
            except Exception as error:  # keep the saved copy if a source is down
                print(f"WARNING: could not refresh {name} ({error}); using the saved copy")

    out_dir = Path(out_dir)
    if out_dir.exists():
        shutil.rmtree(out_dir)
    (out_dir / "api" / "explanations").mkdir(parents=True)
    shutil.copytree(PROJECT_DIR / "static", out_dir / "static")

    client = web.app.test_client()
    summary = {}
    for name, url in ENDPOINTS.items():
        response = client.get(url)
        if response.status_code != 200:
            raise SystemExit(f"{url} returned {response.status_code}")
        payload = response.get_json()
        (out_dir / "api" / f"{name}.json").write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
        summary[name] = payload

    version = str(int(time.time()))
    html = client.get("/").get_data(as_text=True)
    for asset in ("style.css", "app.js"):
        html = html.replace(f'"/static/{asset}"', f'"static/{asset}?v={version}"')
    if '"/static/' in html:
        raise SystemExit("index.html still has an absolute /static/ link")
    html = html.replace('<script src="static/app.js', STATIC_FLAG + '\n  <script src="static/app.js', 1)
    (out_dir / "index.html").write_text(html, encoding="utf-8")
    (out_dir / "404.html").write_text(html, encoding="utf-8")
    (out_dir / ".nojekyll").write_text("", encoding="utf-8")  # serve files exactly as they are
    queue = summary["review-queue"]["queue"]
    note = f"Automatic explanations: {len(queue)} announcement(s) waiting for a person to review (api/review-queue.json)."
    print(note)
    if os.environ.get("GITHUB_STEP_SUMMARY"):  # shows on the workflow run page
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write(f"### NewsLens review queue\n{note}\n\n" + "\n".join(f"- {q['date']} {q['title']} ({'; '.join(q['reasons'])})" for q in queue[:30]) + "\n")
    report = disruption_review_report()
    for line in report:
        print(line)
    if report and os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a", encoding="utf-8") as f:
            f.write("### NewsLens disruptions to recheck\n" + "\n".join(f"- {x}" for x in report) + "\n")
    return summary


def disruption_review_report(today=None) -> list[str]:
    """Verified disruptions that are overdue for review, due within 14 days, or only checked by AI.
    Overdue ones are shown to visitors as 'may be out of date' until someone rechecks them."""
    from datetime import date, timedelta
    today = today or date.today()
    items = json.loads((PROJECT_DIR / "static" / "data" / "disruptions.json").read_text(encoding="utf-8"))["items"]
    out = []
    for d in items:
        due = date.fromisoformat(d["review_due"]) if d.get("review_due") else None
        if due is None:
            out.append(f"{d['id']}: no review date set")
        elif due < today:
            out.append(f"{d['id']}: REVIEW OVERDUE since {due} (shown as 'may be out of date')")
        elif due <= today + timedelta(days=14):
            out.append(f"{d['id']}: review due {due}")
        if d.get("verification_level") != "human_verified" and due is not None and due >= today:
            out.append(f"{d['id']}: not checked by a person yet ({d.get('verification_level', 'unknown')})")
    return out


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", default=str(PROJECT_DIR / "_site"), help="output folder (default: _site)")
    parser.add_argument("--refresh", action="store_true", help="download fresh official data first")
    args = parser.parse_args()
    summary = build(Path(args.out), refresh=args.refresh)
    books = summary["content"]["books"]
    print(f"Built {args.out}: {len(books)} books, {sum(len(b['chapters']) for b in books)} chapters, "
          f"{len(summary['bills']['bills'])} bills, {len(summary['policy']['documents'])} policy documents, "
          f"{len(summary['explanations/status']['verified'])} verified explanations")


if __name__ == "__main__":
    main()
