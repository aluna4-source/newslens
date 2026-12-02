# NewsLens project status

_Updated 2026-12-01. Detailed batch log: `PROGRESS.md`._

## Completed features
- **V3.0 redesign:** navy/ivory/gold design, dark mode, 9 SVG book covers, newspaper-style news, reader toolbar, mobile bottom nav.
- **Library:** 9 books, 27 chapters, 3 reading levels (Simple default), highlights, bookmarks, progress.
- **Congress & Policy, Daily Immigration News:** bills, Federal Register rules, verified explanations with legal-status warnings.
- **Track My Process:** 96 processes (visa / petition / application / status / program / court / step), dashboard, user-marked timeline, processing-time panel, official tools, multiple followed processes.
- **"Why is my application taking so long?":** confirmed disruptions (sourced, checked) vs possibly related developments (keyword-matched, 8 questions, filters) vs background.
- **Explain It Simply:** 73 sourced entries, typo/abbreviation/question search, clickable words.
- **12-language interface** (all 1,403 strings in every language), language picker, RTL for ar/ur, per-script fonts.
- **Privacy:** no accounts/IDs, private mode, Clear my data, Privacy page, no request logging, no trackers.
- **Translation tooling:** `tools/check_translation.py`, `tools/i18n_todo.py`, `tools/content_translation.py` (todo/merge/verify), `tools/untranslated_scan.py`; repeatable news translation (tested end to end).

## Tracker / delay explanation audit (2026-12-01)
- Already working: process picker (96), "Why is my application taking so long?" with confirmed vs possibly related vs background, date/source/agency/type filters, refresh.
- Added: verified disruptions in `static/data/disruptions.json` can now match by process (`match.processes`, `kinds`, `groups`, `timelines`) and apply to everyone following that process when no `countries`/`consulate_words` are given. Previously only country/consulate entry restrictions could be "confirmed".
- Verified disruptions now 5 (2026-12-01): CDC Ebola entry stop; USCIS hold on benefit requests for 39 countries (status uncertain: vacated/enjoined by courts, litigation continues); USCIS Diversity Visa adjustment hold (uncertain); EAD automatic extension ended (ongoing); H-1B $100,000 entry payment through 2027-09-21 (ongoing). Each read from official pages (uscis.gov, federalregister.gov) on 2026-12-01 by a single Claude check, NOT a second reviewer (field `checked_by` says so). New items keep English text in their own `text.en` (no translations yet); new fields: `status`, `more_sources`, `match.confirm:false` (shown as "may apply", never "confirmed" for a person).
- Disruption system upgrade (2026-12-01): every entry now has `nature` (delay / decision hold / policy restriction / added requirement / service interruption / policy change), `verification_level` (ai_single_check | ai_second_check | human_verified; the page says a person has NOT checked unless human_verified), `review_due`, `rechecked_on`, `recheck_note`. Past `review_due` the page shows "may be out of date" and the entry no longer counts as an ongoing disruption. `build_static.py` lists overdue / due-soon / AI-only entries on each workflow run page. Each entry says: confirmed = the government action is real; not confirmed = that it slows your case.
- Recheck result: H-1B $100,000 entry was changed from "ongoing" to "uncertain": a federal court in Massachusetts cancelled the agency guidance on 2026-06-08 (State of California v. Mullin), the First Circuit refused a stay on 2026-07-24, DHS will comply for now (USCIS H-1B FAQ). CDC order: still the newest (Federal Register). USCIS holds / DV hold: no newer USCIS alerts than Aug 28 / Sep 4. EAD rule: no court ruling found (search only). USCIS says it lifted holds for some groups; added to the hold entry.
- Research limit (14 attempts used): Visa Bulletin, NVC, embassy appointment pages are on travel.state.gov / usembassy.gov and return a bot check or 403 to automated reading (not bypassed). Search tool summaries mention a May 18, 2026 visa-services pause at Juba, Kinshasa, Kampala and the end (Aug 21, 2026, CLINIC v. Rubio) of a January 2026 immigrant-visa pause for 75 countries, and India EB retrogression in June/July 2026, but I could not read the source pages, so none was added. A person should read the official pages and add them (or a later session when access works). Direct official tools are already linked in the tracker: Visa Bulletin, NVC timeframes, immigrant-visa scheduling, global visa wait times, CEAC, USCIS processing times. Not added: a visa-statistics tool link (needs a new interface string).
- Not added (no verifiable official evidence available here): Visa Bulletin retrogression and consulate appointment delays (travel.state.gov blocks automated reading; do not bypass), government shutdown effects (only 2018 notices found), ordinary processing times. Add these when a source can be read and checked.

## Explain It Simply audit (2026-12-01)
- Already complete: prominent search box (home + `#/explain`), local fuzzy search (typos, aliases, abbreviations, question words in 12 languages), everyday example per entry, chapters + official sources, clickable terms, "no checked explanation" state (no guessing).
- Added: no-result state now offers "did you mean" links (weak matches, never an answer) or popular terms; 7 more terms are clickable throughout the app (immigrant visa, federal court, shutdown, backlog, appeal, processing time, State Dept).
- Still open: only 73 entries. More entries need sources and checking; new text needs translation later (no new strings added this round).

## News retrieval and reliability audit (2026-12-01)
- Public site checked (curl, no login): the scheduled GitHub Action `Publish NewsLens` runs and succeeds (latest runs 2026-11-28, 11-29, 11-30 x2, 12-02); `api/news|policy|bills.json` on https://aluna4-source.github.io/newslens/ were refreshed on 2026-12-02. So daily official-data refresh works online, not only on the Mac.
- **The public site is old:** it has no `api/daily-news.json` and an older news source label, because everything since V2.5 is committed locally but not pushed. Pushing is needed for the newest features (needs the user's go-ahead).
- Added in `sources.py`: retries (2 retries with waits, only for timeouts/5xx/429); `last_check_status` ok/failed + `last_checked_at` + `new_count` (so "nothing new" is not "failed"); saved items kept if a refresh fails; items that leave a feed stay 180 days; duplicate removal (id, link, same title+day); `first_seen` date. Delay page now shows the existing "some sources could not be refreshed" warning when a refresh failed.
- Not automatic (cannot be, without a paid AI): plain-language summaries of daily news stories are still written and checked by Claude sessions; automatic items show the agency's own words and are labelled "possibly related", never "confirmed". Confirmed disruptions need a sourced, second-checked entry.
- Risks: GitHub disables scheduled workflows after 60 days with no repository activity; the workflow runs the tests first, so a failing test blocks the daily refresh.

## Privacy audit (2026-12-01)
- Checked in code: no accounts or login; only `localStorage` key `newslens.v2` (+ `sessionStorage` private-mode switch); no cookies, beacons, XHR, analytics, or third-party scripts/fonts/images; every `fetch` is a relative file on the same site (so search words never leave the device); private mode blocks all writes and restores saved data when turned off; Clear my data removes both keys; all external links use `noopener noreferrer`; local server logs no requests.
- Added: `<meta name="referrer" content="no-referrer">` (official sites are never told which NewsLens page you came from) and a test that fails if a third-party load, tracker call, or link without `noreferrer` appears.
- Privacy page already says GitHub Pages can see IP address and requested files, that internet providers may see the visit, and that official sites have their own logs; it does not claim full anonymity. No text changed (no translations needed).
- Not tested in a real browser (storage after Clear my data, private mode toggling).

## Automatic plain-language notes (2026-12-01)
- New `autoexplain.py` (rules + sentence templates, no AI, no network, no new storage). Runs inside the existing daily GitHub workflow because `build_static.py` builds `api/policy.json`, `api/news.json` and `api/review-queue.json` from it; no Claude or Mac needed.
- Kind comes from the official type field (proposed rule / final rule / notice / presidential document / USCIS release). Dates, deadlines and agency are copied from official fields; visa and form names are only listed when the official words contain them; exceptions are flagged ("read the source"), not paraphrased. Every note links to its source and says it is automatic and unchecked.
- Reviewed explanations always win (auto is not attached when one exists). Court, delay/closure, fee/ban/suspension wording, USCIS alerts, missing summary, unknown type, or a final rule without a start date go to the review queue with NO explanation (about half of the current items). The workflow run page lists the queue (GITHUB_STEP_SUMMARY).
- Delay page shows "Automatic note" / "Needs a person to check" badges. Auto text is English only (`lang="en"`); no translations generated.
- Limits: court decisions and processing delays cannot be told apart from structured data, so they are queued, not explained. Queue items still need a human (or a Claude session) to write verified explanations.
- Not yet shown outside the delay page (policy pages/home still use the existing translated templates).

## Reusable multilingual explanation templates (2026-12-01)
- 44 short `tpl.*` sentence templates in all 12 interface files (`static/i18n/<lang>.json`): proposed rule, final rule, notice, presidential document, announcement, why it may matter, start/started dates, comment dates, official title, named visas/forms, exceptions, processing delay / decision hold / restriction / requirement / interruption / policy change labels, backlog, awaiting human review, out-of-date warning, confirmed action vs not-confirmed effect, processes affected, unavailable information, failed update vs nothing new, automatic-explanation label, source, last verified, verification levels, "source is English", next review. Passes `tools/check_translation.py --all` (placeholders kept). Written by Claude in this session; machine-written, not reviewed by a person or translator.
- `autoexplain.py` now also returns `facts` (copied official values only: agencies, dates, title, named visas/forms, exception flag). `autoNote()` in `static/app.js` fills the translated templates with those facts. Shown in: delay panel items, policy detail pages, agency news rows (news + home), and disruption cards (kind labels, verification level, review date, outdated warning, confirmed-vs-not-confirmed lines, affected processes). Freshness lines show "could not update, showing saved copy" vs "checked, nothing new".
- Rules kept: reviewed explanations never replaced; items that are complicated/uncertain show only the "a person has not checked this" note; quoted official titles stay in English in an `lang="en" dir="ltr"` quote with a "source is English" line; automatic notes carry the not-human-reviewed label; RTL for ar/ur uses the existing layout (`border-inline-start`).
- Not done / limits: tracker disruption `title/what/...` text of the 4 newer entries and `recheck_note` stay English (labelled "source is English"); syntax-checked and unit-tested but NOT checked in a real browser, so check ar/ur layout visually; the larger content translation project is unchanged.

## Structure and important files
- `app.py` (Flask API), `build_static.py` (GitHub Pages build), `templates/index.html`, `static/app.js` (single-page app), `static/style.css`.
- `content/` (library, explanations, news — English/Spanish originals; do not edit unless asked).
- `static/i18n/<lang>.json` (interface text), `static/i18n/content/<lang>/{library,explanations,news}.json` (Phase 2 translations).
- `static/data/{processes,glossary,disruptions}.json` (tracker catalog, Explain It Simply, verified disruptions).
- Tests: `tests/` (419 passing). Docs: `README.md`, `TESTING_NOTES.md`, `PRODUCT_AUDIT.md`, `PROGRESS.md`.

## Translation completion (Phase 2 content; fields done / total)
| Lang | News /31 | Library /455 | Explanations /744 |
|---|---|---|---|
| fr | 31 | 455 | 744 (complete) |
| de | 31 | 455 | 453 |
| zh | 31 | 455 | 250 |
| ru | 0 | 287 | 0 |
| pt | 31 | 253 | 0 |
| hi | 31 | 224 | 0 |
| ar, bn, id, ur | 0 | 0 | 0 |
Checked with a script: no duplicate or orphaned entries in any language file.
English and Spanish content is original. Live numbers: `.venv/bin/python tools/content_translation.py status`.

## Known issues
- Interface: some strings keep English terms without a native equivalent (mostly hi, bn, ur; see `tools/untranslated_scan.py`). Fix files: `tools/todo/fix_<lang>.json`, apply with `tools/i18n_todo.py applyfix <lang>`.
- Some hi/zh/ru content keeps English country/agency names; brief now requires native script.
- travel.state.gov links could not be machine-checked (bot check); full link check of content URLs not yet completed.
- Not tested: real iPhone, screen reader, Firefox/Safari.

## Remaining work (priority order)
Priority (user, 2026-12-01): finish application functionality before the remaining translations; translations later in small Sonnet batches.
1. Finish Phase 2 content translations (resumable via `tools/content_translation.py todo|merge|verify`).
2. Fix flagged untranslated English (interface, then content).
3. Link check of all source URLs; final audit against all requests; set `REQUIRE_ALL_CONTENT_TRANSLATED = True` in tests.
4. Update TESTING_NOTES / PRODUCT_AUDIT; commit.
5. Upload to GitHub: the user regenerates a token and runs `upload-to-github.command` (everything since V2.5 is local only).

## Public beta release prep (2026-12-01)
- No new features. App is labeled **Public beta** (home intro, footer). Strings `home.intro`, `beta.badge`, `beta.note`, `tier.warning`, `tpl.updatedEnglish` added in 12 languages (machine-written, awaiting human review).
- Delay section: heading "Government updates that may affect your application", badge "May apply to you", warning at section start (we do not know why an individual application is slow).
- English-only content (disruptions, featured reading, news) is marked `lang="en" dir="ltr"` with a note; `markEnglish()` safety net for non-Latin languages.
- Search: exact visa/form names (F-1, H-1B, I-485) now ranked first in the picker and in Explain It Simply (tracker card when no glossary entry is a literal match).
- Glossary: simpler openings for asylum, USCIS, delays, lawyer, ICE, deportation, Congress, green card (English); `revised` list in glossary.json shows "translation may be out of date" in other languages. Detailed text kept.
- Tests: 440 passed, 21 skipped. **Not pushed; waiting for the user's approval.**
- Still open: bulk translations, human review of translations and disruptions, screen-reader testing.

## Content approval cleanup (2026-12-02)
- Reviewed by Claude (AI) against the official pages on 2026-12-02: the 22 USCIS alerts/news that were in the review queue. Short plain English explanations (what, who, dates, what to be careful about) are in `content/news_reviews.json` (`method: ai_source_check`). They never claim a person checked them. The review queue is now empty.
- 29 other (rule-based) news items: a program confirmed that title and release date match the official USCIS page (`page_matched`). Their notes are unchanged; they say "Automatic summary from the official record".
- Warnings kept only where needed: court-order items (DV hold, hold-policy orders, the foreign-government-employee rule) say "A court case or a later rule may change this"; the Lebanon TPS item (ended Nov. 27, 2026) says "This may be out of date".
- UI: the long "A person has not checked it" badge is gone from rows and notes. A quiet line next to the source link now says "AI-checked against official sources" (or "Automatic summary from the official record"), with the date. Disruption records say "AI-checked against official sources" (`tpl.level.*`); `human_verified` still says "Checked by a person" and is never set by AI. New strings chk.ai, chk.auto, chk.change, chk.old in 12 languages (machine-written, awaiting human review).
- Future updates: simple items keep being published automatically by the existing rule-based validation (`autoexplain.py`); complicated ones (court, fees, delays, alerts, missing summary) still go to the review queue and show "no explanation yet". Reviews for new queue items are added to `content/news_reviews.json`.
- Policy documents and bills (all already `verified`, `ai_source_check`) were not changed; their existing "AI check, not a lawyer" line remains. Tests: 443 passed, 21 skipped.
- Not pushed. The earlier release commits are also still unpushed (GitHub sign-in needed). `data/cache/news.json` was refreshed by a local run and left uncommitted.

## Language selector cleanup (2026-12-02)
- Language list shows only "Native name — English name" (e.g. Español — Spanish). One disclaimer (`lang.note`, 12 languages): "Translations are AI-generated and may contain errors. Official documents remain in their original language." It appears at the bottom of the list and in the footer for non-English languages.
- Removed the per-language and per-item "machine translation / AI-written, not reviewed" labels (`tr.status.*`, `tr.footer.*`, `tr.ai`, `tr.machine`). Kept: "not translated yet, English shown" notes, "translation may be out of date", and outdated-information warnings. Nothing claims professional review. `_meta.status` in each language file still records the true status (machine / AI, unreviewed).
- Not pushed.

## News About Your Application (2026-12-02)
- New section **News About Your Application** in Track My Process, above "Processing time". Up to 6 items per followed process, each answering: What happened? When? Why might this matter to you? Could this change your waiting time? Where can I read the original? If nothing fits, it says so and shows no unrelated stories.
- Matching runs only in the browser (`newsMatch` / `newsFor` in static/app.js) for all 96 processes: the process code and forms count most, then the process's own keywords (processes.json), then topic words for its group (`NA_TOPICS`). General words (embassy, visa interview...) never match alone; arrests/prosecutions and opinion are excluded; "Citizenship and Immigration Services" is not treated as news about citizenship; short names (TN, OPT, TPS) must be capitalised. Items older than 450 days are ignored; newer and better matches rank higher. "Why" lists the matched words, and the waiting-time line says "might" only for delay-type news (court, backlog, closure...) and never claims an effect on one case.
- Sources: official (Federal Register, USCIS releases/alerts, reviewed stories, bills) plus a new free independent feed, `data/cache/press.json` (The Guardian public U.S. immigration RSS, news reports only, headline + short summary + link). Labeled "Independent news report"; says it is not official. Refreshed by the existing daily workflow (`build_static.py --refresh` now includes `press`; `/api/press`).
- Tested (browser, offline data): H-1B 6 items, I-485 6, I-765 (EAD) 6, N-400 1, F-1 2, spouse of a U.S. citizen 0 (clear "no recent news" message). Arabic: headings and questions translated, English-only item text marked lang="en" with a note. 17 new strings in 12 languages (machine-written). Tests: 446 passed, 21 skipped.
- Known limits: the saved news is small, so some processes have few or no items; the Guardian immigration feed is mostly enforcement and politics, so it rarely matches visa or benefit processes; item text stays English (labeled). Waiting-time estimates were not touched. Not pushed.
