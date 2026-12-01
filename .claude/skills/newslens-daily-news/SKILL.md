---
name: newslens-daily-news
description: Produce today's NewsLens Daily Immigration News edition (up to five verified EN/ES summaries) with an independent writer and checker, then test and publish. Use only when the user runs /newslens-daily-news [YYYY-MM-DD].
argument-hint: "[edition date, default today]"
disable-model-invocation: true
---

# NewsLens: produce one Daily Immigration News edition

Edition date: **$ARGUMENTS** (if empty, use today's date).

Accuracy matters more than volume. Publishing fewer than five, or none, is correct when
there aren't five recent, distinct, verifiable developments. Never invent, re-date, or
recycle a story.

1. **Read the rules:** `content/news/NEWS_GUIDE.md` (format, 7-day window, sources,
   duplicates, Spanish). Look at earlier editions in `content/news/` so you don't repeat them.
2. **Writer (one subagent):** find candidate developments published in the window, from
   primary official sources first (Federal Register API, USCIS news and alert feeds,
   GovInfo bill status, court records, agency newsrooms). Draft up to five story files in
   `content/news/<date>/` with `review.status: "draft"`, plus `edition.json` listing every
   candidate considered and why it was published or rejected.
3. **Checker (a different subagent, started fresh):** re-read every source; fix or delete
   unsupported text in both languages; confirm the date window, `event_kind`, legal status,
   and that the story isn't a duplicate. Set `"verified"` (with `checked_by`, `checked_on`)
   or `"awaiting_review"` with a reason. It must not be the writer.
4. **Spot-check yourself** the most important claim of each verified story against its
   primary source.
5. **Test:** `.venv/bin/python -m pytest -q` (the news tests check freshness, duplicates,
   the five-a-day limit, official sources, and English/Spanish numbers).
6. **Publish (only with the user's go-ahead):** `git add content/news && git commit -m "Daily news <date>"`,
   then the user uploads (see README: "How to update the public website"). GitHub Actions
   rebuilds the site.
7. Report: the stories published, those rejected and why, and anything left awaiting review.

## After publishing: translate the new edition into the other 10 languages (repeatable)

English and Spanish are written in the story files. The other languages are stored separately and are found automatically:

1. `.venv/bin/python tools/content_translation.py todo news` writes, for every language, only the news fields that have no translation yet (`tools/todo/content/<lang>/news-*.todo.json`).
2. Translate each chunk into the matching `.out.json` file (same keys; simple words at about a 4th–5th grade level; keep form numbers, visa codes, agency acronyms, dates and numbers exactly; never make a development sound more certain than the English). Use at most 2–3 translation subagents at a time, on a lower-cost model.
3. `.venv/bin/python tools/content_translation.py merge` checks and merges them (it rejects lost form numbers, changed numbers, or a wrong paragraph count), then `.venv/bin/python -m pytest -q`.
4. Until a language is merged, the website shows the English story with a notice. Translations are always labeled as machine translations awaiting review.
