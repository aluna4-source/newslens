"""Hand out and merge the interface strings a language is still missing.

    .venv/bin/python tools/i18n_todo.py todo fr        # writes tools/todo/ui_fr.todo.json  (English strings still missing)
    .venv/bin/python tools/i18n_todo.py merge fr       # merges tools/todo/ui_fr.out.json into static/i18n/fr.json
    .venv/bin/python tools/i18n_todo.py status         # strings done per language
    .venv/bin/python tools/i18n_todo.py applyfix fr    # replaces strings with corrections from tools/todo/fix_fr.out.json

A translator reads the .todo.json file ({key: English}) and writes the same keys, translated, to the .out.json file.
`merge` only accepts strings that pass tools/check_translation.py rules, keeps existing strings, and marks the language
complete when nothing is missing.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
I18N = ROOT / "static" / "i18n"
TODO = ROOT / "tools" / "todo"
sys.path.insert(0, str(Path(__file__).parent))
import check_translation as ct  # noqa: E402

LANGS = [c for c in ct.LANGS if c != "en"]


def load(code):
    return json.loads((I18N / f"{code}.json").read_text(encoding="utf-8"))


def save(code, data):
    (I18N / f"{code}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")


def english():
    return load("en")["strings"]


def todo(code):
    en, have = english(), load(code)["strings"]
    missing = {k: v for k, v in en.items() if not have.get(k)}
    TODO.mkdir(exist_ok=True)
    (TODO / f"ui_{code}.todo.json").write_text(json.dumps(missing, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{code}: {len(missing)} strings to translate -> tools/todo/ui_{code}.todo.json")


def ok(key, source, value):
    if not isinstance(value, str) or not value.strip():
        return "empty"
    if sorted(ct.PLACEHOLDER.findall(source)) != sorted(ct.PLACEHOLDER.findall(value)):
        return "placeholders"
    if not key.endswith(".aliases"):
        if [i for i in set(ct.IDENT.findall(source)) if i not in value]:
            return "identifiers"
        if not ct.numbers_match(source, value):
            return "numbers"
    if key == "search.suggest" and value.count("|") != 4:
        return "suggest"
    return ""


def merge(code):
    out = TODO / f"ui_{code}.out.json"
    new = json.loads(out.read_text(encoding="utf-8"))
    new = new.get("strings", new)
    en, data = english(), load(code)
    added, rejected = 0, {}
    for key, value in new.items():
        if key not in en or data["strings"].get(key):
            continue
        why = ok(key, en[key], value)
        if why:
            rejected[key] = why
            continue
        data["strings"][key] = value
        added += 1
    missing = [k for k in en if not data["strings"].get(k)]
    data["_meta"]["complete"] = not missing
    save(code, data)
    print(f"{code}: merged {added}, rejected {len(rejected)} {dict(list(rejected.items())[:8])}, still missing {len(missing)}")


def applyfix(code):
    """Replace existing strings with corrected ones from tools/todo/fix_<code>.out.json (same checks as merge)."""
    out = TODO / f"fix_{code}.out.json"
    new = json.loads(out.read_text(encoding="utf-8"))
    en, data = english(), load(code)
    fixed, rejected = 0, {}
    for key, value in new.items():
        if key not in en:
            continue
        why = ok(key, en[key], value)
        if why:
            rejected[key] = why
            continue
        if data["strings"].get(key) != value:
            data["strings"][key] = value
            fixed += 1
    save(code, data)
    print(f"{code}: fixed {fixed}, rejected {len(rejected)} {dict(list(rejected.items())[:8])}")


def status():
    en = english()
    for code in LANGS:
        have = load(code)["strings"]
        done = sum(1 for k in en if have.get(k))
        print(f"{code}: {done}/{len(en)}{'  complete' if done == len(en) else ''}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    if cmd == "status":
        status()
    elif cmd == "applyfix":
        for code in sys.argv[2:]:
            applyfix(code)
    elif cmd in ("todo", "merge"):
        for code in sys.argv[2:] or LANGS:
            (todo if cmd == "todo" else merge)(code)
    else:
        raise SystemExit(__doc__)
