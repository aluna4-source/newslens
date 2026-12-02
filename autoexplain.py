"""
Automatic plain-language notes for official announcements. No AI, no paid service.

A computer program fills short sentence templates from the *structured* fields that
the Federal Register and USCIS publish (document type, action, dates, agency, title).
It never guesses what an announcement means for a person:

  * Documents with a reviewed explanation (explanations/*.json) are left alone.
  * The kind comes from the official type field (Rule, Proposed Rule, Notice,
    Presidential Document, USCIS news release / alert), not from keywords.
  * Dates and deadlines are copied from the official fields, not worked out.
  * Visa and form names are only *listed* when the official words contain them.
  * Anything complicated or uncertain (court decisions, delays, closures, fees,
    suspensions, missing summary, unknown dates...) goes to a REVIEW QUEUE with no
    explanation at all, so nothing is invented. Keywords decide only WHERE an item
    goes (to a person), never what it means.

Everything here is English only and every result says it is automatic.
"""

from __future__ import annotations

import re
from datetime import date

LABEL = ("Automatic explanation. A computer program wrote this from the official record. "
         "A person has not checked it. Read the official source.")
REVIEW_NOTE = ("No explanation yet. This one may be complicated, so a person needs to check it first. "
               "Read the official source.")
NOT_ABOUT_YOU = "This does not mean your own case will be faster or slower."

# What each official document type is, in simple words, and why it can matter.
KINDS = {
    "proposed_rule": ("a proposed rule",
                      "A proposed rule is an idea for a new rule. It is not a rule yet, and it changes nothing today.",
                      "Final rules often come after proposed rules. They can change forms, fees, or who can apply."),
    "final_rule": ("a final rule",
                   "A final rule is a rule the agency has decided on. Rules have the force of law.",
                   "Rules can change forms, fees, steps, or who can apply. Check the start date."),
    "notice": ("a notice",
               "A notice tells the public about something the agency is doing. It is not a new law.",
               "Notices can tell you about a change in a program or a form. Read it to see if it names your case."),
    "presidential": ("a presidential document",
                     "This is a paper signed by the President. It tells agencies what to do. It is not a law passed by Congress.",
                     "Agencies may need to write rules before anything changes for applicants."),
    "agency_announcement": ("a news release",
                            "A news release is an announcement from the agency. It is not a new law or rule.",
                            "It can tell you about a change in how the agency works. Read it to see if it names your case."),
}

# Reasons an item is not explained automatically. These words only send an item to a person.
REVIEW_PATTERNS = [
    (r"\b(?:court|judge|injunction|vacat\w*|ruling|lawsuit|appeals?|stay(?:ed)? of)\b", "may be about a court decision"),
    (r"\b(?:delay\w*|backlog\w*|processing times?|wait times?|shutdown|outage|clos(?:e|ed|ure)|paus\w+|halt\w*|suspen\w+)\b",
     "may be about a delay, closure, or service problem"),
    (r"\b(?:fees?|cap|lottery|ban|prohibit\w*|restrict\w*|terminat\w*|revok\w*|rescind\w*|emergency|sanction\w*)\b",
     "may change who can apply, how much it costs, or who can stay"),
]
NAMED = [  # visa, form and program names, only listed when the official words contain them
    r"H-1B", r"H-2A", r"H-2B", r"H-4", r"L-1", r"O-1", r"F-1", r"J-1", r"M-1", r"B-1", r"B-2", r"K-1", r"E-2", r"TN", r"EB-[1-5]",
    r"I-\d{2,3}[A-Z]?", r"N-\d{3}", r"DS-\d{3}", r"DACA", r"TPS", r"asylum", r"refugees?", r"naturalization", r"green card",
    r"lawful permanent residen\w+", r"parole", r"VAWA", r"U visa", r"T visa", r"student visas?", r"work permits?",
]
NAMED_RE = re.compile(r"(?<![\w-])(" + "|".join(NAMED) + r")(?![\w-])", re.I)
EXCEPTION_RE = re.compile(r"\b(?:except|exempt\w*|exception\w*|unless)\b", re.I)


def _day(value: str | None) -> str | None:
    try:
        return date.fromisoformat((value or "")[:10]).isoformat()
    except ValueError:
        return None


def _pretty(iso: str) -> str:
    d = date.fromisoformat(iso)
    return f"{d.strftime('%B')} {d.day}, {d.year}"


def _the(agency: str) -> str:
    return f"the {agency}" if re.search(r"Department|Office|Agency|Service|Board|Commission|Bureau", agency) else agency


def _named(text: str) -> list[str]:
    seen: list[str] = []
    for m in NAMED_RE.finditer(text):
        w = m.group(1)
        if w.lower() not in [s.lower() for s in seen]:
            seen.append(w)
    return seen[:8]


def _review_reasons(text: str) -> list[str]:
    return [why for pattern, why in REVIEW_PATTERNS if re.search(pattern, text, re.I)]


def _cut(text: str, n: int) -> str:
    text = re.sub(r"\s+", " ", text or "").strip()
    if len(text) <= n:
        return text
    cut = text[:n]
    return cut[: cut.rfind(" ")] + " …"


def _result(kind_key: str, *, review: list[str], what: str = "", who: str = "", matters: str = "",
            dates: list[str] | None = None, source: dict, facts: dict | None = None) -> dict:
    out = {"generated": True, "method": "rules", "kind": kind_key, "source": source}
    if review:
        out.update(review=True, review_reasons=review, review_note=REVIEW_NOTE, label=LABEL)
    else:
        # "facts" are only copied official values. The website fills them into translated sentence templates
        # (static/i18n/<lang>.json, keys tpl.*); the English text above is the fallback and what the tests check.
        out.update(review=False, what=what, who=who, matters=f"{matters} {NOT_ABOUT_YOU}", dates=dates or [], label=LABEL, facts=facts or {})
    return out


def explain_policy(doc: dict, today: date | None = None) -> dict:
    """doc is one saved Federal Register document (see sources.fetch_policy_updates)."""
    today = today or date.today()
    doc_type = doc.get("doc_type") or ""
    kind_key = {"Proposed Rule": "proposed_rule", "Rule": "final_rule", "Notice": "notice",
                "Presidential Document": "presidential"}.get(doc_type)
    agency = ", ".join(doc.get("agencies") or []) or "A U.S. government agency"
    title, abstract = doc.get("title") or "", (doc.get("abstract") or "").strip()
    source = {"title": title, "publisher": agency, "url": doc.get("url"), "official": True}
    text = f"{title} {abstract} {doc.get('action') or ''}"
    review: list[str] = []
    if not kind_key:
        review.append("unknown kind of document")
        kind_key = "notice"
    if len(abstract) < 40:
        review.append("the official summary is missing or too short")
    published, effective = _day(doc.get("publication_date")), _day(doc.get("effective_on"))
    closes = _day(doc.get("comments_close_on"))
    if not published:
        review.append("no publication date")
    if kind_key == "final_rule" and not effective:
        review.append("a final rule without a clear start date")
    review += _review_reasons(text)
    if review:
        return _result(kind_key, review=review, source=source)

    noun, definition, matters = KINDS[kind_key]
    what = (f"On {_pretty(published)}, {_the(agency)} published {noun} in the Federal Register. {definition} "
            f"The official title is: \"{_cut(title, 160)}\".")
    dates: list[str] = []
    if effective:
        past = effective <= today.isoformat()
        dates.append(f"{'It started' if past else 'It starts'} on {_pretty(effective)}.")
    if closes:
        past = closes < today.isoformat()
        dates.append(f"{'The time to send comments ended' if past else 'People can send comments until'}"
                     f"{' on' if past else ''} {_pretty(closes)}.")
    if doc.get("dates_text"):
        dates.append(f"The official dates text says: \"{_cut(doc['dates_text'], 200)}\"")
    names = _named(f"{title} {abstract}")
    who = ("The official words mention: " + ", ".join(names) + ". Read the source to see exactly who is affected."
           if names else "The official words do not name a visa type. Read the source to see who is affected.")
    if EXCEPTION_RE.search(abstract):
        who += " The official words also mention an exception. Read the source to see it."
    facts = {"agencies": doc.get("agencies") or [], "date": published, "effective": effective, "comments_close": closes,
             "title": title, "named": names, "exception": bool(EXCEPTION_RE.search(abstract))}
    return _result(kind_key, review=[], what=what, who=who, matters=matters, dates=dates, source=source, facts=facts)


def explain_news(item: dict) -> dict:
    """item is one saved USCIS news release or alert."""
    title, summary = item.get("title") or "", item.get("summary") or ""
    agency = item.get("source") or "USCIS"
    source = {"title": title, "publisher": agency, "url": item.get("url"), "official": True}
    review: list[str] = []
    published = _day(item.get("published"))
    if item.get("feed") == "alert":
        review.append("an alert; alerts often describe service problems")
    if not published:
        review.append("no publication date")
    if len(summary) < 40:
        review.append("the official summary is missing or too short")
    review += _review_reasons(f"{title} {summary}")
    if review:
        return _result("agency_announcement", review=review, source=source)
    noun, definition, matters = KINDS["agency_announcement"]
    what = f"On {_pretty(published)}, {_the(agency)} posted {noun}. {definition} The official summary says: \"{_cut(summary, 300)}\""
    names = _named(f"{title} {summary}")
    who = ("The official words mention: " + ", ".join(names) + ". Read the source to see exactly who is affected."
           if names else "The official words do not name a visa type. Read the source to see who is affected.")
    if EXCEPTION_RE.search(summary):
        who += " The official words also mention an exception. Read the source to see it."
    facts = {"agencies": [agency], "date": published, "effective": None, "comments_close": None, "title": title,
             "named": names, "exception": bool(EXCEPTION_RE.search(summary))}
    return _result("agency_announcement", review=[], what=what, who=who, matters=matters, source=source, facts=facts)


def build_review_queue(policy_docs: list[dict], news_items: list[dict]) -> list[dict]:
    """Items a person should check before anything is explained. Skips reviewed ones."""
    queue = []
    for doc in policy_docs:
        auto = doc.get("auto")
        if auto and auto.get("review") and not doc.get("explanation"):
            queue.append({"id": f"fr:{doc['id']}", "title": doc.get("title"), "url": doc.get("url"),
                          "date": doc.get("publication_date"), "reasons": auto["review_reasons"]})
    for item in news_items:
        auto = item.get("auto")
        if auto and auto.get("review"):
            queue.append({"id": f"news:{item['id']}", "title": item.get("title"), "url": item.get("url"),
                          "date": item.get("published"), "reasons": auto["review_reasons"]})
    return queue
