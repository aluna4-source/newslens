"""Find text that was left in English in the translations.

    .venv/bin/python tools/untranslated_scan.py            # summary for every language (interface + content)
    .venv/bin/python tools/untranslated_scan.py --fix-files  # also writes tools/todo/fix_<lang>.json for a translator

Flags:
  * interface strings identical to English (allowed: codes, acronyms, words that are the same in both languages);
  * in non-Latin languages (zh, hi, ar, bn, ur, ru): English words in Latin letters, unless they are an allowed
    identifier/proper name written in parentheses after the term in the reader's own language, e.g.
    "संघीय रजिस्टर (Federal Register)" is fine but "Federal Register" alone is not.
Placeholders like {date} are ignored.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).parent))
import check_translation as ct  # noqa: E402

NON_LATIN = {"zh", "hi", "ar", "bn", "ur", "ru"}
# Words that may legitimately appear in Latin letters on their own (names of people, websites, case names, the product)
ALWAYS_OK = {"newslens", "claude", "anthropic", "https", "http", "www", "gov", "congress.gov", "federalregister",
             "trump", "casa", "inc", "noem", "mullin", "raices", "texas", "maryland", "lsb", "legal", "sidebar",
             "github", "pages", "safari", "chrome", "firefox", "macos", "google"}
# Same spelling in the target language is fine for these keys
SAME_OK = {"bill.congressGov", "my.hlIn", "tr.status.original"}


def english_words(text):
    """English words in Latin letters that are not inside parentheses and not identifiers or placeholders."""
    t = re.sub(r"\{[a-zA-Z]+\}", " ", text)
    t = re.sub(r"\([^)]*\)", " ", t)            # "(Federal Register)" after a translated term is fine
    t = re.sub(r"“[^”]*”|\"[^\"]*\"", " ", t)    # quoted official titles stay in English
    t = ct.IDENT.sub(" ", t)
    return [w for w in re.findall(r"[A-Za-z][A-Za-z'’-]{2,}", t) if w.lower() not in ALWAYS_OK and not w.isupper()]


def scan_interface(code):
    en = json.loads((ROOT / "static/i18n/en.json").read_text(encoding="utf-8"))["strings"]
    tr = json.loads((ROOT / f"static/i18n/{code}.json").read_text(encoding="utf-8"))["strings"]
    out = {}
    for key, value in tr.items():
        if key.endswith(".aliases") or key in SAME_OK:
            continue
        if code in NON_LATIN:
            words = english_words(value)
            if words:
                out[key] = words
        elif value == en.get(key) and len(value) > 3 and not re.fullmatch(r"[A-Z0-9][A-Z0-9 ,./()+\-–·&]*", value):
            out[key] = ["identical to English"]
    return out


def scan_content(code):
    out = {}
    folder = ROOT / "static/i18n/content" / code
    if code not in NON_LATIN or not folder.exists():
        return out
    for f in folder.glob("*.json"):
        data = json.loads(f.read_text(encoding="utf-8"))
        for unit, fields in data.items():
            if unit == "_meta":
                continue
            for path, value in fields.items():
                texts = value if isinstance(value, list) else [value]
                words = [w for t in texts for w in english_words(t)]
                if len(words) >= 3:   # a few untranslated proper names in long legal text are acceptable
                    out[f"{f.stem}:{unit}|{path}"] = words[:6]
    return out


if __name__ == "__main__":
    langs = [c for c in ct.LANGS if c != "en"]
    for code in langs:
        ui, content = scan_interface(code), scan_content(code)
        print(f"{code}: interface {len(ui)} flagged, content {len(content)} flagged")
        if "--fix-files" in sys.argv and ui:
            tr = json.loads((ROOT / f"static/i18n/{code}.json").read_text(encoding="utf-8"))["strings"]
            en = json.loads((ROOT / "static/i18n/en.json").read_text(encoding="utf-8"))["strings"]
            (ROOT / "tools/todo").mkdir(exist_ok=True)
            (ROOT / f"tools/todo/fix_{code}.json").write_text(json.dumps(
                {k: {"english": en[k], "current": tr[k], "flag": v} for k, v in ui.items()}, ensure_ascii=False, indent=1), encoding="utf-8")
