# Daily Immigration News: writing and review guide

NewsLens publishes **up to five** plain-language news summaries per day ("an edition").
Each summary is one JSON file in `content/news/<YYYY-MM-DD>/<slug>.json`, plus one
`edition.json` per day. The website shows **only** summaries whose `review.status`
is `"verified"`. Everything is checked by `news.py` and `tests/test_news.py`.

Accuracy matters more than volume. **Never invent a development to reach five.**
If fewer than five recent, distinct, verifiable developments exist, publish fewer
and say why in `edition.json`.

## What counts as a news item

- A real immigration-related development **first published or decided within the
  7 days up to and including the edition date** (for example, a Federal Register
  rule, a court order, a USCIS/DHS/DOJ announcement, a bill passing a chamber).
- **Distinct:** not the same development as another summary in any edition
  (`dedupe_key` must be unique across the whole archive), and not just a restatement
  of an older development already covered.
- **Verifiable from a primary source:** the main source must be official
  (a `.gov` site, a federal court record, or Congress.gov/GovInfo). Reputable news
  reporting may be added **only for context**, with `"kind": "reporting"`, and the
  text must say "reported by …" for anything that comes only from reporting.
- Never change a source's publication date. `primary_source.published` is the date
  printed on the source.

## Accuracy rules (same as the explanation library)

1. Read the primary source itself. Every sentence must be supported by a listed source.
2. Plain language, neutral tone, no advice, no predictions, no opinions.
3. Say exactly what kind of event it is (`event_kind`) and its legal status
   (`status_note`): a proposal is not a law; a court order may be temporary or appealed;
   an announcement is not a regulation.
4. `who_affected` names only groups the source names.
5. Spanish says the same thing as English (same facts, numbers, dates, hedges).
   Use USCIS's official Spanish terms (e.g. *carga pública*, *suspensión de remoción*,
   *Notificación de Comparecencia*). Numbers and dates must match.
6. If anything material can't be confirmed, set `review.status` to `"awaiting_review"`
   and explain in `review.notes`. It will not be published.

## Story file format

```json
{
  "id": "2026-11-15-short-slug",
  "edition": "2026-11-15",
  "event_kind": "regulation",
  "headline": {"en": "...", "es": "..."},
  "what_happened": {"en": "...", "es": "..."},
  "why_it_matters": {"en": "...", "es": "..."},
  "who_affected": {"en": "...", "es": "..."},
  "background": {"en": "...", "es": "..."},
  "status_note": {"en": "...", "es": "..."},
  "primary_source": {"title": "...", "publisher": "...", "url": "https://...", "published": "2026-11-12", "official": true},
  "sources": [
    {"title": "...", "publisher": "...", "url": "https://...", "published": "2026-11-12",
     "accessed": "2026-11-15", "supports": "what this source supports", "kind": "official"}
  ],
  "dedupe_key": "federalregister:2026-23003",
  "review": {"status": "draft", "written_by": "...", "written_on": "2026-11-15",
             "checked_by": null, "checked_on": null, "notes": ""}
}
```

- `id` = `<edition>-<slug>`, and the file name is `<slug>.json` inside the edition folder.
- `event_kind` is one of: `proposal` (proposed rule or bill introduced), `regulation`
  (final or interim final rule), `enacted_law`, `congressional_action` (vote, passage,
  hearing), `court_ruling`, `executive_action` (presidential document),
  `agency_announcement` (press release, alert, policy memo), `other`.
- `sources[].kind` is `official`, `court`, or `reporting`. `primary_source.url` must
  also appear in `sources`.
- `dedupe_key`: `federalregister:<doc number>`, `bill:<119-hr-1234>:<action date>`,
  `court:<court>:<case no>:<doc no>`, or the normalized primary URL.
- Each text field: 1–4 sentences. `headline` under 120 characters and not just the
  official title.

## edition.json

```json
{
  "date": "2026-11-15",
  "target": 5,
  "note": {"en": "Why there are N stories today (if fewer than 5).", "es": "..."},
  "considered": [
    {"title": "...", "url": "https://...", "published": "2026-11-12",
     "decision": "published | rejected", "reason": "..."}
  ]
}
```

## Review workflow

1. **Writer** drafts each story from primary sources (`review.status: "draft"`).
2. **Independent checker** (a different reviewer) re-reads every source, fixes or deletes
   unsupported text in both languages, checks the date window and duplicates, then sets
   `"verified"` (with `checked_by`, `checked_on`) or `"awaiting_review"` with a reason.
3. Run `.venv/bin/python -m pytest -q` and push. GitHub Actions publishes the site.

In Claude Code, the project skill `/newslens-daily-news` runs this whole workflow.
