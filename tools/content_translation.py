"""Phase 2: translate long content (library chapters, legal explanations, news summaries) into the 10 new languages.

The original content files are never changed. Translations are stored separately in
static/i18n/content/<lang>/{library,explanations,news}.json as {unit: {path: text}}, where `unit` is a book id,
a bill key / Federal Register document number, or a news edition date, and `path` is the place of an {"en": ...}
field inside what the website receives from /api/... . The browser loads these files only for the chosen language.

    .venv/bin/python tools/content_translation.py status                 # progress per language and part
    .venv/bin/python tools/content_translation.py todo fr [library]      # writes chunk files tools/todo/content/fr/*.todo.json
    .venv/bin/python tools/content_translation.py merge fr               # checks and merges every *.out.json for fr
    .venv/bin/python tools/content_translation.py check fr               # re-checks everything already merged
    .venv/bin/python tools/content_translation.py verify [fr]            # item-by-item completeness against the SOURCE
                                                                         # (every article, chapter + reading level, explanation)

A translator reads a .todo.json chunk ({"unit|path": English text or list of paragraphs}) and writes the same keys,
translated, to the matching .out.json file. Lists must keep the same number of paragraphs.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
sys.path.insert(0, str(Path(__file__).parent))
import check_translation as ct  # noqa: E402

LANGS = ["zh", "hi", "ar", "fr", "bn", "pt", "id", "ur", "ru", "de"]
PARTS = ["news", "library", "explanations"]
STORE = ROOT / "static" / "i18n" / "content"
TODO = ROOT / "tools" / "todo" / "content"
CHUNK_CHARS = 9000


def bilingual_fields(obj, prefix=""):
    """Yield (path, english) for every {"en": ..., "es": ...} object inside obj."""
    if isinstance(obj, dict):
        if "en" in obj and set(obj) <= {"en", "es"} and isinstance(obj["en"], (str, list)):
            yield prefix, obj["en"]
            return
        for key, value in obj.items():
            yield from bilingual_fields(value, f"{prefix}.{key}" if prefix else key)
    elif isinstance(obj, list):
        for i, value in enumerate(obj):
            yield from bilingual_fields(value, f"{prefix}.{i}" if prefix else str(i))


def source_units():
    """{part: {unit: {path: english}}} taken from the same API answers the website uses."""
    import app as web
    client = web.app.test_client()
    content = client.get("/api/content").get_json()
    units = {"library": {}, "explanations": {}, "news": {}}
    for book in content["books"]:
        units["library"][book["id"]] = dict(bilingual_fields(book))
    units["library"]["_topics"] = dict(bilingual_fields(content["topics"]))
    for bill in client.get("/api/bills").get_json()["bills"]:
        fields = {p: v for p, v in bilingual_fields(bill) if p.split(".")[0] in ("explanation", "explain", "impacts")}
        if fields:
            units["explanations"][f"bill:{bill['key']}"] = fields
    for doc in client.get("/api/policy").get_json()["documents"]:
        fields = {p: v for p, v in bilingual_fields(doc) if p.split(".")[0] == "explanation"}
        if fields:
            units["explanations"][f"fr:{doc['id']}"] = fields
    for edition in client.get("/api/daily-news").get_json()["editions"]:
        units["news"][edition["date"]] = dict(bilingual_fields(edition))
    for part in units:  # keep only fields with real English text
        for unit in list(units[part]):
            units[part][unit] = {p: v for p, v in units[part][unit].items() if (v if isinstance(v, str) else any(v))}
            if not units[part][unit]:
                del units[part][unit]
    return units


def load_store(lang, part):
    path = STORE / lang / f"{part}.json"
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return {}


def save_store(lang, part, data, complete=False):
    (STORE / lang).mkdir(parents=True, exist_ok=True)
    meta = {"language": lang, "status": "machine_unreviewed", "generator": "Claude (Anthropic) subagents", "complete": complete,
            "note": "Machine translation of the English original. Not reviewed by a person or a professional translator."}
    data["_meta"] = meta
    (STORE / lang / f"{part}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1, sort_keys=True), encoding="utf-8")


def problem(source, value):
    """Return why a translation is not acceptable, or ''."""
    if isinstance(source, list):
        if not isinstance(value, list) or len(value) != len(source):
            return "paragraph count differs"
        for s, v in zip(source, value):
            why = problem(s, v)
            if why:
                return why
        return ""
    if not isinstance(value, str) or not value.strip():
        return "empty"
    lost = [i for i in set(ct.IDENT.findall(source)) if i not in value]
    if lost:
        return f"legal identifiers changed {lost}"
    if ct.digits(source) != ct.digits(value):
        return "numbers differ"
    return ""


def missing(lang, units=None):
    units = units or source_units()
    out = {}
    for part in PARTS:
        store = load_store(lang, part)
        for unit, fields in units[part].items():
            done = store.get(unit, {})
            for path, english in fields.items():
                if path not in done:
                    out.setdefault(part, {})[f"{unit}|{path}"] = english
    return out


def size(v):
    return len(v) if isinstance(v, str) else sum(len(x) for x in v)


def todo(lang, only=None):
    miss = missing(lang)
    folder = TODO / lang
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob("*.todo.json"):
        if not old.with_name(old.name.replace(".todo.", ".out.")).exists():
            old.unlink()
    n = 0
    for part in PARTS:
        if only and part != only:
            continue
        chunk, total, idx = {}, 0, 0
        items = list(miss.get(part, {}).items())
        for i, (key, english) in enumerate(items):
            chunk[key] = english
            total += size(english)
            if total >= CHUNK_CHARS or i == len(items) - 1:
                while (folder / f"{part}-{idx:03d}.todo.json").exists():
                    idx += 1
                (folder / f"{part}-{idx:03d}.todo.json").write_text(json.dumps(chunk, ensure_ascii=False, indent=1), encoding="utf-8")
                n += 1
                chunk, total = {}, 0
    print(f"{lang}: wrote {n} chunk files in tools/todo/content/{lang}/")


def merge(lang):
    units = source_units()
    folder = TODO / lang
    added, rejected = 0, []
    stores = {part: load_store(lang, part) for part in PARTS}
    for out in sorted(folder.glob("*.out.json")):
        part = out.name.split("-")[0]
        try:
            new = json.loads(out.read_text(encoding="utf-8"))
        except json.JSONDecodeError as error:
            rejected.append(f"{out.name}: invalid JSON ({error})")
            continue
        for key, value in new.items():
            unit, _, path = key.partition("|")
            source = units[part].get(unit, {}).get(path)
            if source is None:
                continue
            why = problem(source, value)
            if why:
                rejected.append(f"{key}: {why}")
                continue
            stores[part].setdefault(unit, {})[path] = value
            added += 1
        done = all(k.partition("|")[2] in stores[part].get(k.partition("|")[0], {}) for k in new)
        if done:
            out.unlink()
            todo_file = out.with_name(out.name.replace(".out.", ".todo."))
            if todo_file.exists():
                todo_file.unlink()
    for part, data in stores.items():
        data.pop("_meta", None)
        if data:
            save_store(lang, part, data, complete=not gaps(lang, part, units, data))
    print(f"{lang}: merged {added}, rejected {len(rejected)}")
    for r in rejected[:15]:
        print("  ", r)


def item_name(part, unit, path):
    """A readable name for one translatable item: an article, a chapter + reading level, an explanation field."""
    bits = path.split(".")
    if part == "library" and unit != "_topics" and len(bits) > 1 and bits[0] == "chapters":
        level = f" level {bits[3]}" if len(bits) > 3 and bits[2] == "levels" else f" {bits[2]}" if len(bits) > 2 else ""
        return f"book {unit}, chapter {int(bits[1]) + 1}{level}"
    if part == "news":
        return f"edition {unit}, story {int(bits[1]) + 1} {bits[2]}" if bits[0] == "stories" else f"edition {unit} {path}"
    return f"{unit} {path}"


def gaps(lang, part, units=None, store=None):
    """Every source field of this part that has no translation (checked against the source, not the to-do files)."""
    units = units or source_units()
    store = store if store is not None else load_store(lang, part)
    return [item_name(part, unit, path) for unit, fields in units[part].items() for path in fields
            if path not in store.get(unit, {})]


def verify(langs):
    units = source_units()
    all_ok = True
    for lang in langs:
        for part in PARTS:
            missing_items = gaps(lang, part, units)
            total = sum(len(f) for f in units[part].values())
            print(f"{lang} {part}: {total - len(missing_items)}/{total}" + ("  COMPLETE" if not missing_items else ""))
            for m in missing_items[:5]:
                print("    missing:", m)
            all_ok = all_ok and not missing_items
    return all_ok


def status():
    units = source_units()
    totals = {p: sum(len(f) for f in units[p].values()) for p in PARTS}
    print("fields to translate:", totals)
    for lang in LANGS:
        row = []
        for part in PARTS:
            store = load_store(lang, part)
            done = sum(1 for unit, fields in units[part].items() for p in fields if p in store.get(unit, {}))
            row.append(f"{part} {done}/{totals[part]}")
        print(f"{lang}: " + " | ".join(row))


def check(lang):
    units = source_units()
    bad = []
    for part in PARTS:
        for unit, fields in load_store(lang, part).items():
            if unit == "_meta":
                continue
            for path, value in fields.items():
                source = units[part].get(unit, {}).get(path)
                if source is None:
                    bad.append(f"{part} {unit}|{path}: no longer in the English source")
                elif problem(source, value):
                    bad.append(f"{part} {unit}|{path}: {problem(source, value)}")
    print(f"{lang}: {len(bad)} problem(s)")
    for b in bad[:20]:
        print("  ", b)
    return bad


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    langs = [a for a in sys.argv[2:] if a in LANGS] or LANGS
    part = next((a for a in sys.argv[2:] if a in PARTS), None)
    if cmd == "status":
        status()
    elif cmd == "todo":
        for lang in langs:
            todo(lang, part)
    elif cmd == "merge":
        for lang in langs:
            merge(lang)
    elif cmd == "verify":
        sys.exit(0 if verify(langs) else 1)
    elif cmd == "check":
        sys.exit(1 if any([check(lang) for lang in langs]) else 0)
    else:
        raise SystemExit(__doc__)
