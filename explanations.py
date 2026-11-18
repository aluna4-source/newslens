"""
The plain-language explanation library for bills and policy documents.

Each explanation is a JSON file in content/explanations/bills/ or
content/explanations/policy/, written from official sources and checked by a
second reviewer (see content/explanations/EXPLANATION_GUIDE.md).

The website only shows explanations whose review status is "verified".
Everything else is labeled "awaiting review", so nothing unchecked is ever
presented as an explanation.
"""

from __future__ import annotations

import difflib
import json
import re
from pathlib import Path
from urllib.parse import urlparse

LANGS = ("en", "es")
LEGAL_KINDS = {"bill", "enacted_law", "proposed_rule", "final_rule", "interim_final_rule",
               "presidential_action", "notice"}
REVIEW_STATUSES = {"draft", "verified", "awaiting_review"}
# The legal-status check is separate from the content check: confirming what a
# document SAYS is not the same as confirming that it is in effect TODAY.
LEGAL_STATUS_RESULTS = {"confirmed", "unconfirmed", "not_applicable"}
REVIEW_METHODS = {"ai_source_check"}  # automated checks by Claude agents, never a lawyer
DATE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
TEXT_FIELDS = ("headline", "what_happened", "simple_terms", "who_affected", "status", "why_it_matters")
BILL_ID = re.compile(r"^\d{2,3}-(hr|s|hjres|sjres)-\d+$")
POLICY_ID = re.compile(r"^\d{4}-\d{4,6}$")


def _bilingual_text(value) -> bool:
    return (isinstance(value, dict)
            and all(isinstance(value.get(lang), str) and value[lang].strip() for lang in LANGS))


def is_official(url: str) -> bool:
    host = urlparse(url).hostname or ""
    return host.endswith(".gov") or host == "gov" or host.endswith(".uscourts.gov")


def restates_title(text: str, title: str) -> bool:
    """True if an explanation is basically just the official title again."""
    a = re.sub(r"[^a-z0-9 ]", "", (text or "").lower()).strip()
    b = re.sub(r"[^a-z0-9 ]", "", (title or "").lower()).strip()
    if not a or not b:
        return False
    if len(a.split()) <= len(b.split()) + 5:
        return difflib.SequenceMatcher(None, a, b).ratio() > 0.6
    return False


def check_explanation(item: dict, expected_id: str | None = None) -> list[str]:
    """Lists every problem with one explanation file. An empty list means it is valid."""
    problems = []
    iid = item.get("id", "?")
    if expected_id and iid != expected_id:
        problems.append(f"{iid}: id does not match file name {expected_id}")
    kind = item.get("kind")
    if kind not in ("bill", "policy"):
        problems.append(f"{iid}: kind must be 'bill' or 'policy'")
    elif kind == "bill" and not BILL_ID.match(iid):
        problems.append(f"{iid}: bill id must look like 119-s-5")
    elif kind == "policy" and not POLICY_ID.match(iid):
        problems.append(f"{iid}: policy id must be a Federal Register document number")
    if item.get("legal_kind") not in LEGAL_KINDS:
        problems.append(f"{iid}: legal_kind must be one of {sorted(LEGAL_KINDS)}")
    for field in TEXT_FIELDS:
        if not _bilingual_text(item.get(field)):
            problems.append(f"{iid}: {field} needs English and Spanish text")
    if item.get("before") is not None and not _bilingual_text(item.get("before")):
        problems.append(f"{iid}: before must be null or have English and Spanish text")
    if kind == "bill" and not _bilingual_text(item.get("why_introduced")):
        problems.append(f"{iid}: bills need why_introduced in English and Spanish")
    changes = item.get("what_changes") or {}
    en, es = changes.get("en"), changes.get("es")
    if not (isinstance(en, list) and isinstance(es, list) and 1 <= len(en) <= 6 and len(en) == len(es)
            and all(isinstance(x, str) and x.strip() for x in en + es)):
        problems.append(f"{iid}: what_changes needs 1-6 items, the same number in English and Spanish")
    note = item.get("time_sensitive_note")
    if note is not None and not _bilingual_text(note):
        problems.append(f"{iid}: time_sensitive_note must be null or bilingual")
    sources = item.get("sources") or []
    if not sources:
        problems.append(f"{iid}: no sources")
    for s in sources:
        if not str(s.get("url", "")).startswith("https://"):
            problems.append(f"{iid}: every source needs an https link")
        if not s.get("supports"):
            problems.append(f"{iid}: every source needs a 'supports' note")
        if not s.get("accessed"):
            problems.append(f"{iid}: every source needs an 'accessed' date")
    if sources and not any(is_official(s.get("url", "")) for s in sources):
        problems.append(f"{iid}: needs at least one official .gov source")
    review = item.get("review") or {}
    if review.get("status") not in REVIEW_STATUSES:
        problems.append(f"{iid}: review.status must be one of {sorted(REVIEW_STATUSES)}")
    if review.get("status") == "verified" and not (review.get("checked_by") and review.get("checked_on")):
        problems.append(f"{iid}: a verified explanation needs checked_by and checked_on")
    if review.get("method") is not None and review.get("method") not in REVIEW_METHODS:
        problems.append(f"{iid}: review.method must be one of {sorted(REVIEW_METHODS)}")
    problems += _check_legal_status(iid, item.get("legal_status_check"))
    problems += _check_human_review(iid, item.get("human_legal_review"))
    return problems


def _check_legal_status(iid: str, lsc) -> list[str]:
    """The optional legal_status_check block (required for items reviewed in the
    November 2026 audit; see content/explanations/EXPLANATION_GUIDE.md)."""
    if lsc is None:
        return []
    p = []
    if not isinstance(lsc, dict):
        return [f"{iid}: legal_status_check must be an object"]
    if lsc.get("result") not in LEGAL_STATUS_RESULTS:
        p.append(f"{iid}: legal_status_check.result must be one of {sorted(LEGAL_STATUS_RESULTS)}")
    for field in ("checked_on", "records_through"):
        if not DATE.match(str(lsc.get(field) or "")):
            p.append(f"{iid}: legal_status_check.{field} must be a date (YYYY-MM-DD)")
    if not _bilingual_text(lsc.get("summary")):
        p.append(f"{iid}: legal_status_check.summary needs English and Spanish text")
    if lsc.get("result") == "unconfirmed":
        for field in ("uncertain", "needed"):
            if not _bilingual_text(lsc.get(field)):
                p.append(f"{iid}: an unconfirmed legal status needs '{field}' in English and Spanish")
    checked = lsc.get("sources_checked")
    if not (isinstance(checked, list) and checked and all(isinstance(x, str) and x.strip() for x in checked)):
        p.append(f"{iid}: legal_status_check.sources_checked must list what was searched")
    return p


def _check_human_review(iid: str, review) -> list[str]:
    """A review by a qualified person. Only a human may fill this in; AI checks never do."""
    if review is None:
        return []
    if not (isinstance(review, dict) and review.get("reviewer") and review.get("qualification")
            and DATE.match(str(review.get("date") or ""))):
        return [f"{iid}: human_legal_review needs reviewer, qualification and date (or null)"]
    return []


def load_all(base: Path) -> tuple[dict[str, dict], list[str]]:
    """Returns ({id: explanation}, problems). Invalid files are left out and reported."""
    base = Path(base)
    out, problems = {}, []
    for sub in ("bills", "policy"):
        for path in sorted((base / sub).glob("*.json")):
            try:
                item = json.loads(path.read_text(encoding="utf-8"))
            except json.JSONDecodeError as error:
                problems.append(f"{path.name}: not valid JSON ({error})")
                continue
            item_problems = check_explanation(item, path.stem)
            if item_problems:
                problems += item_problems
                continue
            out[item["id"]] = item
    return out, problems


def public_view(item: dict | None) -> dict:
    """What the website receives. review_status is one of:
      not_written         no explanation file exists
      awaiting_review     written but its content isn't checked (draft or awaiting_review): NOT shown
      status_unconfirmed  content checked, but current legal status could not be confirmed:
                          shown with a prominent warning
      verified            content checked and legal status checked (or no status check recorded,
                          for items checked before the November 2026 audit)
    """
    if not item:
        return {"review_status": "not_written", "explanation": None}
    if (item.get("review") or {}).get("status") != "verified":
        return {"review_status": "awaiting_review", "explanation": None}
    if (item.get("legal_status_check") or {}).get("result") == "unconfirmed":
        return {"review_status": "status_unconfirmed", "explanation": item}
    return {"review_status": "verified", "explanation": item}
