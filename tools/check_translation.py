"""Check a NewsLens interface translation against the English original.

    .venv/bin/python tools/check_translation.py fr        # one language
    .venv/bin/python tools/check_translation.py --all     # every file in static/i18n

Checks, for static/i18n/<code>.json:
  * the file has "_meta" (with an honest "status") and "strings";
  * every English key is present and no value is empty;
  * every {placeholder} in the English text is kept exactly;
  * legal identifiers are kept exactly: form numbers (I-130, N-400, DS-160, ETA-9089...),
    visa classes (H-1B, EB-5, F2A...), section numbers like 221(g), and amounts/years in digits;
  * "search.suggest" keeps 5 suggestions separated by "|".
It prints the problems and exits with status 1 if there are any.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

I18N = Path(__file__).resolve().parent.parent / "static" / "i18n"
LANGS = ["en", "zh", "hi", "es", "ar", "fr", "bn", "pt", "id", "ur", "ru", "de"]
STATUSES = {"original", "ai_written_unreviewed", "machine_unreviewed", "human_reviewed"}
PLACEHOLDER = re.compile(r"\{[a-zA-Z]+\}")
# Identifiers that must survive translation unchanged
IDENT = re.compile(
    r"\b(?:I|N|DS|EOIR|ETA|AR|G)-\d{1,4}[A-Z]?\b"      # forms: I-130, N-400, DS-160, EOIR-26, ETA-9089, I-821D, N-600K
    r"|\b(?:EB|IR|CR|DV|SB)-\d\b"                      # EB-5, IR-1, CR-1
    r"|\b[A-Z]-\d[A-Z]?\d?\b"                          # H-1B, L-1A, F-1, O-1, J-2, K-1, H-2A, R-1, C-1
    r"|\bF2A\b|\bF2B\b|\b221\(g\)"
    r"|\b(?:USCIS|DHS|CBP|ICE|EOIR|NVC|DACA|TPS|ESTA|PERM|USMCA|CEAC|RFE|EAD|SEVIS|USRAP|NTA|AAO|BIA)\b"
)
NUMBER = re.compile(r"\d[\d,.]*\d|\d")


def digits(text: str) -> list[str]:
    return sorted(re.sub(r"[,.]", "", n) for n in NUMBER.findall(text))


MONTHS = ["jan(?:uary)?", "feb(?:ruary)?", "mar(?:ch)?", "apr(?:il)?", "may", "june?", "july?", "aug(?:ust)?", "sep(?:t(?:ember)?)?", "oct(?:ober)?", "nov(?:ember)?", "dec(?:ember)?"]


def numbers_match(source: str, value: str) -> bool:
    """Every number in the English must be kept. The only extra numbers allowed are month numbers for months the
    English names (Chinese writes "11月" for "November")."""
    from collections import Counter
    want, got = Counter(digits(source)), Counter(digits(value))
    if want - got:
        return False
    extra = got - want
    if not extra:
        return True
    low = source.lower()
    allowed = Counter(str(i + 1) for i, m in enumerate(MONTHS) for _ in range(len(re.findall(rf"\b{m}\b", low))))
    return not (extra - allowed)


def check(code: str) -> list[str]:
    path = I18N / f"{code}.json"
    if not path.exists():
        return [f"{code}: file missing ({path})"]
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        return [f"{code}: not valid JSON ({error})"]
    en = json.loads((I18N / "en.json").read_text(encoding="utf-8"))["strings"]
    meta, strings = data.get("_meta", {}), data.get("strings")
    problems = []
    if not isinstance(strings, dict):
        return [f"{code}: no 'strings' object"]
    if meta.get("status") not in STATUSES:
        problems.append(f"{code}: _meta.status must be one of {sorted(STATUSES)}")
    if code != "en" and meta.get("status") == "original":
        problems.append(f"{code}: a translation cannot be labeled 'original'")
    for key, source in en.items():
        value = strings.get(key)
        if not isinstance(value, str) or not value.strip():
            problems.append(f"{code}: missing or empty: {key}")
            continue
        if sorted(PLACEHOLDER.findall(source)) != sorted(PLACEHOLDER.findall(value)):
            problems.append(f"{code}: placeholders differ in {key}: {PLACEHOLDER.findall(source)} vs {PLACEHOLDER.findall(value)}")
        missing = [i for i in set(IDENT.findall(source)) if i not in value]
        if missing and not key.endswith(".aliases"):
            problems.append(f"{code}: legal identifiers changed in {key}: {missing}")
        if code != "en" and not key.endswith(".aliases") and not numbers_match(source, value):
            # Numbers (dates, amounts, ages, years) must be kept; Western digits are required.
            problems.append(f"{code}: numbers differ in {key}: {digits(source)} vs {digits(value)}")
    if strings.get("search.suggest", "").count("|") != 4:
        problems.append(f"{code}: search.suggest must have 5 items separated by '|'")
    extra = sorted(set(strings) - set(en))
    if extra:
        problems.append(f"{code}: keys not in English (remove them): {extra[:10]}")
    return problems


def main() -> None:
    codes = LANGS if "--all" in sys.argv else [a for a in sys.argv[1:] if not a.startswith("-")]
    if not codes:
        raise SystemExit(__doc__)
    problems = [p for code in codes for p in check(code)]
    for p in problems[:200]:
        print(p)
    print(f"{len(problems)} problem(s) in {', '.join(codes)}")
    sys.exit(1 if problems else 0)


if __name__ == "__main__":
    main()
