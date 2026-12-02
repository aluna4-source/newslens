# NewsLens progress checklist

This file is the single place that says what is finished and what is left, so work can continue in a new session
(for example after a usage limit) without redoing anything. Update it at every milestone.

## Milestones

- [x] **V3.0 redesign** (ivory / navy / gold, book covers, newspaper news, reader toolbar). Commit `45c1071`, backup tag `v2.5-pre-redesign`.
- [x] **V4.0 Phase 1 code** (backup tag `v3.0-pre-tracker`): Track My Process (96 processes), dashboard, "Why is my application taking so long?", Explain It Simply (73 entries) and clickable words, 12-language picker with RTL, private mode, Clear my data, Privacy page, server logging reduced. Tests in `tests/test_v4_tracker_i18n.py`.
- [x] **Interface translations**: all 12 languages complete (commit after Hindi, Bengali, Urdu) (`static/i18n/<lang>.json`, about 1,403 strings each). A language is finished when `_meta.complete` is `true` and `.venv/bin/python tools/check_translation.py <lang>` prints 0 problems.
- [ ] **Phase 2 content translations** (library chapters, legal explanations, news summaries) for the 10 new languages. See below.
- [ ] Final testing in every language (RTL, keyboard, phone, dark mode), docs, commit.
- [ ] Upload to GitHub (needs the owner's token; see README "How to update the public website").

## Interface translation status (strings done / 1,403)

Run `.venv/bin/python tools/check_translation.py --all` for the live numbers. Missing strings appear in English until done.

## Phase 2 content translation status

Run `.venv/bin/python tools/content_translation.py verify` for the authoritative numbers: it compares every news story,
every chapter at every reading level, and every legal explanation field with the source (not with the to-do files).
`status` gives a short summary. Each stored part records `_meta.complete`; the tests fail if a part marked complete has gaps,
and `REQUIRE_ALL_CONTENT_TRANSLATED` in tests/test_v4_tracker_i18n.py is switched to True at release.

## Batch log

- 2026-12-01: recovered partial interface translations from the interrupted run; Phase 1 commit `dcfd0c7`; pipeline `f2a931d`; interface batch `63bfce6`.
- 2026-12-01: main search tolerates spelling mistakes; new news editions are queued for translation automatically
  (`tools/content_translation.py todo news`, documented in the daily-news skill). Content translation brief:
  `tools/CONTENT_TRANSLATOR_BRIEF.md`. Started content translation (fr first; at most 3 translators at a time, Sonnet).

- 2026-12-01: completed batches so far: fr news+library, de news+library, pt news+half library, ru most of library.
  News chunks had disappeared from some to-do lists; fixed by regenerating, and replaced reliance on to-do files with
  `verify` (source-based completeness) plus a test.

- 2026-12-01 (after second usage limit): recovered interrupted batches (hi +19, zh +13 chunks). Verify totals then:
  fr 1093/1230, de 610/1230, zh 347/1230, ru 287/1230, pt 284/1230, hi 255/1230, ar/bn/id/ur 0/1230.

## How to continue after an interruption

1. `git status` and `git log --oneline -5` to see the last milestone.
2. Interface: `.venv/bin/python tools/check_translation.py --all | tail -12` shows what is missing.
3. Content: `.venv/bin/python tools/content_translation.py status`, then translate the next pending chunks
   (`tools/content_translation.py todo <lang>` writes the chunk files still to translate; the translation goes to the matching
   `*.out.json` file; `tools/content_translation.py merge <lang>` checks and merges finished chunks).
4. Run `.venv/bin/python -m pytest -q` before every commit.

## Honesty rules for translations

- English is the original. Spanish was written with AI help; every other language is a machine translation (Claude subagents) and is labeled "awaiting review". Nothing is called professionally reviewed.
- Form numbers, visa codes, agency acronyms, section numbers, dates, and amounts must stay exactly as in English (the checkers enforce this).
- Official government documents stay in their original language.
