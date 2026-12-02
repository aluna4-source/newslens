"""
Free official data sources for NewsLens.

- Bills: GovInfo "Bill Status" XML files (free, no key), from the Library of
  Congress / Government Publishing Office. Optional: a free Congress.gov API key
  lets NewsLens also discover recently active immigration bills.
- Policy updates: the Federal Register API (free, no key), the official journal
  of federal rules, proposed rules, notices, and presidential documents.

Everything downloaded is saved in data/cache/ with the time it was fetched, so
the website can always say how fresh the information is. Nothing here is
written by an AI, and nothing is invented: if a download fails, the website
shows the last saved copy or says the data is unavailable.
"""

from __future__ import annotations

import json
import os
import re
import ssl
import threading
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timezone
from email.utils import parsedate_to_datetime
import hashlib
from html import unescape
from pathlib import Path

USER_AGENT = "NewsLens/2.0 (educational project; local use)"
TIMEOUT = 25
GOVINFO_BILL_URL = "https://www.govinfo.gov/bulkdata/BILLSTATUS/{congress}/{type}/BILLSTATUS-{congress}{type}{number}.xml"
CONGRESS_API = "https://api.congress.gov/v3"
FEDREG_API = "https://www.federalregister.gov/api/v1/documents.json"
# USCIS's public "News Releases" RSS feed (free, official, no key).
USCIS_NEWS_RSS = "https://www.uscis.gov/news/rss-feed/23269"
USCIS_ALERTS_RSS = "https://www.uscis.gov/news/rss-feed/22984"
# Independent journalism: The Guardian's free, public U.S. immigration feed (headline, date, short summary, link back to the article).
PRESS_FEEDS = [("The Guardian", "https://www.theguardian.com/us-news/usimmigration/rss")]

BILL_TYPES = {"hr": "H.R.", "s": "S.", "hjres": "H.J.Res.", "sjres": "S.J.Res."}
CONGRESS_GOV_TYPE_SLUG = {
    "hr": "house-bill", "s": "senate-bill",
    "hjres": "house-joint-resolution", "sjres": "senate-joint-resolution",
}

IMMIGRATION_AGENCIES = [
    "u-s-citizenship-and-immigration-services",
    "executive-office-for-immigration-review",
    "u-s-immigration-and-customs-enforcement",
    "u-s-customs-and-border-protection",
]

DISCOVERY_PATTERN = re.compile(
    r"immigra|alien|asylum|refugee|\bvisas?\b|deport|removal|border|citizenship|"
    r"naturaliz|\bDACA\b|dreamer|undocumented|sanctuary|green card|H-2A|H-1B|"
    r"migrant|\bICE\b|parole|temporary protected status",
    re.IGNORECASE,
)


class SourceError(Exception):
    pass


# ---------------------------------------------------------------------------
# Small helpers
# ---------------------------------------------------------------------------

def _ssl_context():
    """
    The python.org installer for Mac doesn't trust any certificates by default.
    Use the Mac's own trusted certificates instead (via the 'truststore' package
    that is already installed), or the system certificate file as a backup.
    """
    try:
        import truststore
        return truststore.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    except Exception:
        if Path("/etc/ssl/cert.pem").exists():
            return ssl.create_default_context(cafile="/etc/ssl/cert.pem")
        return ssl.create_default_context()


SSL_CONTEXT = _ssl_context()


RETRY_DELAYS = (2, 6)   # seconds to wait before the 2nd and 3rd try


def _get(url: str, *, accept: str = "*/*") -> bytes:
    """Downloads a URL. Temporary problems (timeouts, 5xx, 429) are retried twice;
    a clear refusal (404, 403...) is not, because trying again will not help."""
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": accept})
    last = None
    for attempt in range(len(RETRY_DELAYS) + 1):
        try:
            with urllib.request.urlopen(request, timeout=TIMEOUT, context=SSL_CONTEXT) as response:
                return response.read()
        except Exception as error:  # network errors, HTTP errors, timeouts
            last = error
            code = getattr(error, "code", None)
            if code is not None and code < 500 and code != 429:
                break
            if attempt < len(RETRY_DELAYS):
                time.sleep(RETRY_DELAYS[attempt])
    raise SourceError(f"Could not download {url.split('?')[0]}: {last}") from last


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def strip_html(text: str) -> str:
    text = re.sub(r"</p>\s*<p>", "\n\n", text or "")
    text = re.sub(r"<li>", "\n• ", text)
    text = re.sub(r"<[^>]+>", "", text)
    text = unescape(text)
    return re.sub(r"[ \t]+", " ", re.sub(r"\n{3,}", "\n\n", text)).strip()


def current_congress(today: date | None = None) -> int:
    """A Congress lasts two years and starts on January 3 of odd-numbered years."""
    today = today or date.today()
    year = today.year
    if year % 2 == 0 or (today.month == 1 and today.day < 3):
        year -= 1 if year % 2 == 0 else 2
    return (year - 1789) // 2 + 1


def congress_end_date(congress: int) -> str:
    return f"{1789 + 2 * congress}-01-03"


def bill_label(bill_type: str, number: str) -> str:
    return f"{BILL_TYPES.get(bill_type, bill_type.upper())} {number}"


def bill_key(congress: int, bill_type: str, number: str) -> str:
    return f"{congress}-{bill_type}-{number}"


# ---------------------------------------------------------------------------
# Legislative status, derived only from the official action record
# ---------------------------------------------------------------------------

STATUS_ORDER = [
    "introduced", "in_committee", "passed_house", "passed_senate",
    "passed_both", "to_president", "vetoed", "became_law", "signed_into_law",
    "did_not_become_law",
]


def derive_status(actions: list[dict], laws: list[dict], congress: int,
                  origin: str, today: date | None = None) -> dict:
    """
    Works out where a bill stands using the Library of Congress action codes
    (8000 = passed House, 17000 = passed Senate, 28000 = presented to the
    President, 36000 = became public law) and the "laws" list. Passing one
    chamber is never treated as becoming law.
    """
    codes = {a.get("code") for a in actions}
    texts = [a.get("text", "") for a in actions]

    def any_text(prefix: str) -> bool:
        return any(t.startswith(prefix) for t in texts)

    passed_house = "8000" in codes or any_text("Passed/agreed to in House")
    passed_senate = "17000" in codes or any_text("Passed/agreed to in Senate")
    to_president = "28000" in codes or any_text("Presented to President")
    signed = any_text("Signed by President")
    vetoed = any(("Vetoed by President" in t) or ("Pocket Vetoed" in t) for t in texts)
    referred = any(a.get("type") in ("IntroReferral", "Committee") and "referred" in a.get("text", "").lower()
                   for a in actions) or any(a.get("type") == "Committee" for a in actions)

    if laws:
        status = "signed_into_law" if signed else "became_law"
    elif vetoed:
        status = "vetoed"
    elif to_president:
        status = "to_president"
    elif passed_house and passed_senate:
        status = "passed_both"
    elif passed_house:
        status = "passed_house"
    elif passed_senate:
        status = "passed_senate"
    elif referred:
        status = "in_committee"
    else:
        status = "introduced"

    ended = congress < current_congress(today)
    final = status
    if ended and not laws:
        final = "did_not_become_law"

    steps = {
        "introduced": True,
        "in_committee": referred or status != "introduced",
        "passed_house": passed_house,
        "passed_senate": passed_senate,
        "to_president": to_president,
        "law": bool(laws),
    }
    order = (["introduced", "in_committee", "passed_house", "passed_senate", "to_president", "law"]
             if origin != "Senate" else
             ["introduced", "in_committee", "passed_senate", "passed_house", "to_president", "law"])
    return {
        "status": final,
        "furthest_stage": status,
        "congress_ended": ended,
        "congress_end_date": congress_end_date(congress),
        "steps": [{"id": s, "done": steps[s]} for s in order],
        "vetoed": vetoed,
    }


# ---------------------------------------------------------------------------
# Bills from GovInfo (no key needed)
# ---------------------------------------------------------------------------

def _text(element, path, default=""):
    found = element.find(path)
    return (found.text or "").strip() if found is not None and found.text else default


def parse_bill_status_xml(raw: bytes) -> dict:
    root = ET.fromstring(raw)
    bill = root.find("bill")
    if bill is None:
        raise SourceError("The bill status file had an unexpected format.")
    congress = int(_text(bill, "congress", "0"))
    bill_type = _text(bill, "type").lower()
    number = _text(bill, "number")
    origin = _text(bill, "originChamber")

    actions = []
    for item in bill.findall("actions/item"):
        actions.append({
            "date": _text(item, "actionDate"),
            "text": _text(item, "text"),
            "type": _text(item, "type"),
            "code": _text(item, "actionCode"),
            "source": _text(item, "sourceSystem/name"),
        })
    laws = [{"type": _text(i, "type"), "number": _text(i, "number")} for i in bill.findall("laws/item")]
    sponsors = [{
        "name": _text(i, "fullName"), "party": _text(i, "party"), "state": _text(i, "state"),
    } for i in bill.findall("sponsors/item")]
    cosponsors = bill.findall("cosponsors/item")
    cosponsor_parties: dict[str, int] = {}
    for item in cosponsors:
        party = _text(item, "party") or "?"
        cosponsor_parties[party] = cosponsor_parties.get(party, 0) + 1

    summaries = []
    for item in bill.findall("summaries/summary"):
        summaries.append({
            "version": _text(item, "actionDesc"),
            "date": _text(item, "actionDate"),
            "updated": _text(item, "updateDate")[:10],
            "text": strip_html(_text(item, "text")),
        })
    summaries.sort(key=lambda s: (s["date"], s["updated"]))
    committees = sorted({_text(i, "name") for i in bill.findall("committees/item") if _text(i, "name")})

    # Keep the Library of Congress actions (the standardized ones), newest first.
    loc_actions = [a for a in actions if a["source"] == "Library of Congress"] or actions
    seen, timeline = set(), []
    for a in sorted(loc_actions, key=lambda a: a["date"], reverse=True):
        key = (a["date"], a["text"])
        if key not in seen:
            seen.add(key)
            timeline.append({"date": a["date"], "text": a["text"]})

    status = derive_status(actions, laws, congress, origin)
    return {
        "key": bill_key(congress, bill_type, number),
        "congress": congress,
        "type": bill_type,
        "number": number,
        "label": bill_label(bill_type, number),
        "title": _text(bill, "title"),
        "origin_chamber": origin,
        "introduced": _text(bill, "introducedDate"),
        "policy_area": _text(bill, "policyArea/name"),
        "sponsors": sponsors,
        "cosponsor_count": len(cosponsors),
        "cosponsor_parties": cosponsor_parties,
        "committees": committees,
        "latest_action": {
            "date": _text(bill, "latestAction/actionDate"),
            "text": _text(bill, "latestAction/text"),
        },
        "laws": laws,
        "status": status,
        "timeline": timeline[:25],
        "crs_summary": summaries[-1] if summaries else None,
        "congress_gov_url": _text(bill, "legislationUrl") or (
            f"https://www.congress.gov/bill/{congress}th-congress/"
            f"{CONGRESS_GOV_TYPE_SLUG.get(bill_type, bill_type)}/{number}"),
        "record_url": GOVINFO_BILL_URL.format(congress=congress, type=bill_type, number=number),
        "record_updated": _text(bill, "updateDate")[:10],
    }


def fetch_bill(congress: int, bill_type: str, number: str) -> dict:
    url = GOVINFO_BILL_URL.format(congress=congress, type=bill_type, number=number)
    return parse_bill_status_xml(_get(url, accept="application/xml"))


def discover_bills_with_key(api_key: str, congress: int, pages: int = 4) -> list[tuple[int, str, str]]:
    """
    Optional (needs a free Congress.gov API key): looks through the most recently
    updated bills and keeps those whose official title mentions immigration
    topics. Each one is then checked against its GovInfo record.
    """
    found = []
    for page in range(pages):
        query = urllib.parse.urlencode({
            "format": "json", "limit": 250, "offset": page * 250,
            "sort": "updateDate+desc", "api_key": api_key,
        }, safe="+")
        data = json.loads(_get(f"{CONGRESS_API}/bill/{congress}?{query}", accept="application/json"))
        for item in data.get("bills", []):
            bill_type = str(item.get("type", "")).lower()
            if bill_type in BILL_TYPES and DISCOVERY_PATTERN.search(item.get("title", "")):
                found.append((congress, bill_type, str(item.get("number"))))
        if not data.get("pagination", {}).get("next"):
            break
    return found


# ---------------------------------------------------------------------------
# Policy updates from the Federal Register (no key needed)
# ---------------------------------------------------------------------------

FR_FIELDS = ["title", "type", "abstract", "publication_date", "effective_on", "html_url",
             "pdf_url", "agencies", "document_number", "comments_close_on", "action",
             "dates", "subtype", "signing_date"]

PAPERWORK_PATTERN = re.compile(
    r"Information Collection|Currently Approved Collection|New Collection|Privacy Act of 1974|"
    r"Sunshine Act|Commercial Gauger|Commercial Laborator|Customs Broker|Cruising Licenses|"
    r"Interest Rates", re.I)

# USCIS and the immigration courts publish mostly immigration documents. ICE and
# CBP also publish customs and trade documents, so those are filtered by words.
RELEVANCE_PATTERN = re.compile(
    r"immigra|\baliens?\b|asylum|refugee|\bvisas?\b|\bparole\b|ordered removed|removal proceedings|"
    r"deport|naturaliz|citizenship|nonimmigrant|H-1B|H-2[AB]|temporary protected status|\bTPS\b|"
    r"migrant|border security|southern border|restriction on entry|entry of (?:certain )?(?:aliens|nationals|immigrants)",
    re.I)
# Title 8 occasionally includes customs or shipping items that are not immigration policy.
NOT_IMMIGRATION_PATTERN = re.compile(r"Airport Designation|Seaplane|Lightering|User Fee Airports|Cruising Licenses", re.I)
CEREMONIAL_PATTERN = re.compile(r"\b(?:Day|Week|Month), \d{4}$")


def _fr_query(params: list[tuple[str, str]], per_page: int = 40) -> list[dict]:
    base = [("per_page", str(per_page)), ("order", "newest")] + [("fields[]", f) for f in FR_FIELDS]
    url = FEDREG_API + "?" + urllib.parse.urlencode(base + params)
    return json.loads(_get(url, accept="application/json")).get("results", [])


def classify_policy(doc: dict, today: date | None = None) -> dict:
    """Describes a Federal Register document's status from its own dates only."""
    today = today or date.today()
    doc_type = doc.get("type", "")
    effective = doc.get("effective_on")
    comments = doc.get("comments_close_on")
    if doc_type == "Proposed Rule":
        state = "proposed"
    elif doc_type == "Presidential Document":
        state = "presidential"
    elif effective:
        state = "scheduled" if effective > today.isoformat() else "took_effect"
    elif doc_type == "Rule":
        state = "final_rule"
    else:
        state = "notice"
    category = {
        "Presidential Document": "executive",
        "Rule": "agency_rule",
        "Proposed Rule": "agency_rule",
    }.get(doc_type, "agency_notice")
    return {"state": state, "category": category,
            "comments_open": bool(comments and comments >= today.isoformat())}


def fetch_policy_updates() -> list[dict]:
    core = [("conditions[agencies][]", a) for a in IMMIGRATION_AGENCIES[:2]]
    enforcement = [("conditions[agencies][]", a) for a in IMMIGRATION_AGENCIES[2:]]
    rules = [("conditions[type][]", "RULE"), ("conditions[type][]", "PRORULE")]
    docs = []
    # Rules and proposed rules that change Title 8 of the Code of Federal Regulations
    # ("Aliens and Nationality"). This catches immigration rules no matter which
    # agency label they carry; since 2025 many are published under the Department
    # of Homeland Security name alone, without USCIS or ICE.
    docs += [d for d in _fr_query([("conditions[cfr][title]", "8")] + rules, 60)
             if not NOT_IMMIGRATION_PATTERN.search(d.get("title", ""))]
    docs += _fr_query(core + rules)
    docs += _fr_query(core + [("conditions[type][]", "NOTICE")])
    # ICE, CBP, and the President also publish many non-immigration documents
    # (trade, customs, holidays), so those are kept only if the title or summary
    # is about immigration.
    others = _fr_query(enforcement + rules, 60) + _fr_query(enforcement + [("conditions[type][]", "NOTICE")], 60)
    others += _fr_query([("conditions[type][]", "PRESDOCU")], 100)
    docs += [d for d in others
             if RELEVANCE_PATTERN.search(f"{d.get('title', '')} {d.get('abstract') or ''}")
             and not CEREMONIAL_PATTERN.search(d.get("title", ""))]

    seen, results = set(), []
    for doc in docs:
        number = doc.get("document_number")
        if (not number or number in seen or number.startswith("C")  # "C1-..." are correction notices
                or PAPERWORK_PATTERN.search(doc.get("title", ""))):
            continue
        seen.add(number)
        agencies = [a.get("name") for a in doc.get("agencies", []) if a.get("name")]
        specific = [a for a in agencies if a not in ("Homeland Security Department", "Justice Department")]
        agencies = specific or agencies  # show "Executive Office for Immigration Review", not just "Justice Department"
        results.append({
            "id": number,
            "title": doc.get("title", ""),
            "doc_type": doc.get("type", ""),
            "subtype": doc.get("subtype"),
            "action": doc.get("action"),
            "abstract": (doc.get("abstract") or "").strip(),
            "dates_text": doc.get("dates"),
            "agencies": agencies or ["Executive Office of the President"],
            "publication_date": doc.get("publication_date"),
            "signing_date": doc.get("signing_date"),
            "effective_on": doc.get("effective_on"),
            "comments_close_on": doc.get("comments_close_on"),
            "url": doc.get("html_url"),
            "pdf_url": doc.get("pdf_url"),
            **classify_policy(doc),
        })
    results.sort(key=lambda d: d.get("publication_date") or "", reverse=True)
    return results[:60]



# ---------------------------------------------------------------------------
# Agency news releases (USCIS RSS feed, free and official)
# ---------------------------------------------------------------------------

def parse_rss(raw: bytes, source: str) -> list[dict]:
    """Reads an RSS 2.0 feed. Each item keeps the agency's own words; nothing
    is rewritten. Items without a title or link are skipped."""
    root = ET.fromstring(raw)
    channel = root.find("channel")
    items = []
    for item in (channel.findall("item") if channel is not None else []):
        title = (item.findtext("title") or "").strip()
        link = (item.findtext("link") or "").strip()
        if not title or not link.startswith("https://"):
            continue
        published = None
        try:
            published = parsedate_to_datetime(item.findtext("pubDate") or "").date().isoformat()
        except (TypeError, ValueError):
            pass
        items.append({
            "id": hashlib.sha1(link.encode()).hexdigest()[:12],
            "title": unescape(title),
            "url": link,
            "published": published,
            "summary": strip_html(item.findtext("description") or "")[:600],
            "source": source,
        })
    items.sort(key=lambda i: i["published"] or "", reverse=True)
    return items


def fetch_agency_news() -> list[dict]:
    """USCIS news releases and USCIS alerts, newest first (by the feed's own date)."""
    agency = "U.S. Citizenship and Immigration Services (USCIS)"
    items = [{**i, "feed": "news_release"} for i in parse_rss(_get(USCIS_NEWS_RSS, accept="application/rss+xml"), agency)[:30]]
    try:
        alerts = parse_rss(_get(USCIS_ALERTS_RSS, accept="application/rss+xml"), agency)[:20]
    except (SourceError, ET.ParseError):
        alerts = []  # the news releases alone are still useful
    seen = {i["url"] for i in items}
    items += [{**i, "feed": "alert"} for i in alerts if i["url"] not in seen]
    items.sort(key=lambda i: i.get("published") or "", reverse=True)
    return items

def fetch_press() -> list[dict]:
    """Recent independent news reports about U.S. immigration. Only headline, date, a short summary and the link are kept."""
    items, errors = [], []
    for name, url in PRESS_FEEDS:
        try:
            got = parse_rss(_get(url, accept="application/rss+xml"), name)[:40]
            # News reporting only: opinion columns, videos, podcasts and live blogs are not news reports.
            skip = ("/commentisfree/", "/video/", "/audio/", "/gallery/", "/live/", "/picture/", "/podcasts/")
            items += [{**i, "summary": i["summary"][:300], "feed": "press"} for i in got if not any(x in i["url"] for x in skip)]
        except (SourceError, ET.ParseError) as error:
            errors.append(f"{name}: {error}")
    if not items and errors:
        raise SourceError("; ".join(errors))
    items.sort(key=lambda i: i.get("published") or "", reverse=True)
    return items


def dedupe_items(items: list[dict]) -> list[dict]:
    """Removes repeats: same id, same link, or the same headline on the same day."""
    seen, out = set(), []
    for i in items:
        title = re.sub(r"[^a-z0-9]+", " ", (i.get("title") or "").lower()).strip()
        day = (i.get("published") or i.get("publication_date") or "")[:10]
        keys = {("id", i.get("id")), ("url", i.get("url")), ("title", title, day) if title else None} - {None, ("id", None), ("url", None)}
        if keys & seen:
            continue
        seen |= keys
        out.append(i)
    return out


# ---------------------------------------------------------------------------
# Cache: saved copies with "fetched at" times, refreshed in the background
# ---------------------------------------------------------------------------

class DataStore:
    MAX_AGE_SECONDS = 12 * 60 * 60   # refresh twice a day at most
    RETRY_AFTER_ERROR_SECONDS = 10 * 60

    def __init__(self, cache_dir: Path, watchlist_path: Path):
        self.cache_dir = Path(cache_dir)
        self.watchlist_path = Path(watchlist_path)
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._running: set[str] = set()
        self._last_attempt: dict[str, float] = {}

    # --- files ---
    def _path(self, name: str) -> Path:
        return self.cache_dir / f"{name}.json"

    def read(self, name: str) -> dict | None:
        try:
            return json.loads(self._path(name).read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError):
            return None

    def _write(self, name: str, data: dict) -> None:
        tmp = self._path(name).with_suffix(".tmp")
        tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        tmp.replace(self._path(name))

    def watchlist(self) -> list[dict]:
        try:
            return json.loads(self.watchlist_path.read_text(encoding="utf-8"))
        except (FileNotFoundError, json.JSONDecodeError):
            return []

    # --- refreshing ---
    def is_refreshing(self, name: str) -> bool:
        return name in self._running

    def is_stale(self, name: str) -> bool:
        data = self.read(name)
        if not data or not data.get("fetched_at"):
            return True
        fetched = datetime.fromisoformat(data["fetched_at"])
        return (datetime.now(timezone.utc) - fetched).total_seconds() > self.MAX_AGE_SECONDS

    def refresh_in_background(self, name: str, *, force: bool = False) -> bool:
        with self._lock:
            if name in self._running:
                return False
            last = self._last_attempt.get(name, 0)
            if not force and time.time() - last < self.RETRY_AFTER_ERROR_SECONDS and not self.is_stale(name):
                return False
            if force and time.time() - last < 60:
                return False  # be polite to the free services
            self._running.add(name)
            self._last_attempt[name] = time.time()
        threading.Thread(target=self._refresh, args=(name,), daemon=True).start()
        return True

    def _refresh(self, name: str) -> None:
        try:
            if name == "bills":
                self.refresh_bills()
            elif name == "policy":
                self.refresh_policy()
            elif name == "news":
                self.refresh_news()
            elif name == "press":
                self.refresh_press()
        finally:
            with self._lock:
                self._running.discard(name)

    def refresh_bills(self) -> dict:
        watch = self.watchlist()
        wanted = {(int(w["congress"]), w["type"].lower(), str(w["number"])) for w in watch}
        errors = []
        discovered = set()
        api_key = os.environ.get("CONGRESS_API_KEY", "").strip()
        if api_key:
            try:
                discovered = set(discover_bills_with_key(api_key, current_congress())) - wanted
            except SourceError as error:
                errors.append(f"Congress.gov discovery: {error}")
        targets = sorted(wanted) + sorted(discovered)[:40]

        def load(target):
            try:
                return fetch_bill(*target), None
            except Exception as error:  # keep going if one bill fails
                return None, f"{bill_label(target[1], target[2])}: {error}"

        bills = []
        with ThreadPoolExecutor(max_workers=6) as pool:
            for bill, error in pool.map(load, targets):
                if error:
                    errors.append(error)
                    continue
                key = (bill["congress"], bill["type"], bill["number"])
                if key in discovered and bill.get("policy_area") != "Immigration":
                    continue  # discovered by title only; keep only official "Immigration" bills
                bill["curated"] = key in wanted
                bills.append(bill)

        previous = self.read("bills")
        if not bills and previous:
            previous["last_error"] = "; ".join(errors[:3]) or "No bills could be downloaded."
            previous["last_error_at"] = _now_iso()
            previous["last_checked_at"] = previous["last_error_at"]
            previous["last_check_status"] = "failed"
            self._write("bills", previous)
            return previous
        data = {
            "fetched_at": _now_iso(),
            "source": "GovInfo Bill Status (Library of Congress / U.S. Government Publishing Office)",
            "discovery": "congress.gov" if api_key else "watchlist only",
            "bills": bills,
            "errors": errors,
            "last_checked_at": _now_iso(),
            "last_check_status": "ok",
        }
        self._write("bills", data)
        return data

    # --- shared refresh logic for policy and news ---
    KEEP_DAYS = 180   # items that dropped out of a feed stay visible this long

    def _finish_refresh(self, name: str, key: str, source: str, fetch, date_field: str, cap: int) -> dict:
        """Downloads, merges with the saved copy, and records what happened.
        Three outcomes are kept apart: ok with new items, ok with nothing new
        (last_check_status "ok", new_count 0), and failed (the saved copy is
        kept untouched and last_error says why)."""
        previous = self.read(name) or {key: [], "fetched_at": None}
        now = _now_iso()
        try:
            fresh = fetch()
        except Exception as error:  # a failed download must never erase saved information
            previous.setdefault(key, [])
            previous.update(last_error=str(error), last_error_at=now, last_checked_at=now, last_check_status="failed")
            self._write(name, previous)
            return previous
        old_ids = {i.get("id") for i in previous.get(key, [])}
        for i in fresh:
            i["first_seen"] = next((o.get("first_seen") for o in previous.get(key, []) if o.get("id") == i.get("id")), None) or now[:10]
        cutoff = (datetime.now(timezone.utc).date().toordinal() - self.KEEP_DAYS)
        kept = [o for o in previous.get(key, []) if o.get("id") not in {i["id"] for i in fresh}
                and (o.get(date_field) or "9999")[:10] >= date.fromordinal(cutoff).isoformat()]
        merged = dedupe_items(fresh + kept)
        merged.sort(key=lambda i: i.get(date_field) or "", reverse=True)
        data = {
            "fetched_at": now, "source": source, key: merged[:cap],
            "last_checked_at": now, "last_check_status": "ok",
            "new_count": len([i for i in merged if i.get("id") not in old_ids]),
            "last_error": None, "last_error_at": None,
        }
        self._write(name, data)
        return data

    def refresh_policy(self) -> dict:
        return self._finish_refresh("policy", "documents", "Federal Register API (federalregister.gov)",
                                    fetch_policy_updates, "publication_date", 120)

    def refresh_news(self) -> dict:
        return self._finish_refresh("news", "items", "USCIS News Releases and Alerts RSS feeds (uscis.gov)",
                                    fetch_agency_news, "published", 90)

    def refresh_press(self) -> dict:
        return self._finish_refresh("press", "items", "Independent news (The Guardian public RSS feed)", fetch_press, "published", 80)

    def age_hours(self, name: str) -> float | None:
        data = self.read(name)
        if not data or not data.get("fetched_at"):
            return None
        fetched = datetime.fromisoformat(data["fetched_at"])
        return round((datetime.now(timezone.utc) - fetched).total_seconds() / 3600, 1)
