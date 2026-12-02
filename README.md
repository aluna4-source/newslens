# NewsLens: Immigration, explained

NewsLens is a free website that explains U.S. immigration law and policy in plain language, with the interface in **12 languages** (English, 简体中文, हिन्दी, Español, العربية, Français, বাংলা, Português, Bahasa Indonesia, اردو, Русский, Deutsch). It works like a reading app:

- a **Library** of short books and chapters, each in three reading levels (Simple is the default);
- **Track My Process**: follow your own immigration process like a flight or package tracker, and see what may explain a delay;
- **Explain It Simply**: type any word or question ("Congress", "What is a priority date?") and get a short, sourced, simple explanation;
- **Congress & Policy** pages that follow immigration bills and official policy changes;
- **My Library**, where you can save chapters, highlight text, and track your reading progress.

No account, no ads, no tracking, no paid service. Everything personal stays in your browser.

> NewsLens gives general educational information, **not legal advice**. Laws and policies change. Every page links to its official sources and shows when it was last checked.

> **Public beta.** NewsLens is new and may have mistakes. It is not legal advice. Machine-written translations (11 languages besides English) have **not** been checked by a person; English text that has no translation yet is labeled as English (with a note) instead of being hidden. Translations of glossary entries whose English text was just simplified are marked "may be out of date". Verified disruptions are checked by one AI pass, not by a lawyer. Always check the official government source.

## How to start NewsLens on your Mac

1. Open the **Terminal** app.
2. Go to the project folder:
   ```bash
   cd ~/Desktop/NewsLens_Agentic_Project
   ```
3. Start NewsLens:
   ```bash
   .venv/bin/python app.py
   ```
4. Open **http://127.0.0.1:5050** in your browser (Safari, Chrome, or Firefox).

To try it without downloading anything new from the government websites (uses the saved copy in `data/cache`):

```bash
NEWSLENS_OFFLINE=1 .venv/bin/python app.py
```

To stop NewsLens, click the Terminal window and press **Control-C**.

> If you see "Address already in use", an older copy of NewsLens is still running. Find that Terminal window and press Control-C, then start it again.

Nothing needs to be installed or paid for. The project's Python environment (`.venv`) already has everything.

## What's in it

| Page | What you can do |
|---|---|
| **Home** | Featured reading (a different chapter each day) with an original illustration for its topic; **Continue reading** directly below it, with your overall reading progress (a progress ring and "chapters read"); **Immigration updates**: a compact panel with four tabs (News · Policy · Congress · USCIS), each showing only the **3 most recent** items with their kind, date, source and status labels (including "Legal status unconfirmed" and "Explanation awaiting fact check"), the last-verified time, any stale-data warning, and a "See all" button; a shelf of the 9 book covers |
| **Daily Immigration News archive** (`#/news`) | Every edition by date, newest first; each story has its own page with 6 sections: what happened, why it matters, who may be affected, background, what kind of development it is (proposal, regulation, court ruling, agency announcement…), and sources labeled as official, court record, or news reporting |
| **Library** | 9 books and 27 chapters: Asylum, DACA, Visas, Green Cards, Citizenship, Deportation & Removal, Immigration Courts, How Immigration Law Is Made, and Know Your Rights |
| **Reading a chapter** | Switch between **Simple**, **Standard**, and **Detailed** (separately written versions), and between English and Spanish. Select words to highlight them, save the chapter, and see key terms, an example, "Why this matters", and sources. The chapter is marked as read when you reach the end. |
| **Congress & Policy → Bills** | 12 immigration bills from the 119th Congress, each with a plain-language headline, status, sponsor, last action, a labeled progress bar ("Stage 3 of 6: Passed House"), filters, and links to Congress.gov. **Read the explanation** opens a full explainer page (see below). |
| **Congress & Policy → Enacted laws** | Only the followed bills that became law (with a Public Law number) |
| **Congress & Policy → Executive actions** | Presidential documents from the Federal Register |
| **Congress & Policy → Agency rules & notices** | Final rules, proposed rules, and notices from USCIS, the immigration courts, ICE, and CBP. Items with a checked explanation open a full explainer page. Each item has one of four labels: no label (checked); **Legal status unconfirmed** (the explanation is shown under a warning saying what is uncertain and what would confirm it); **Explanation awaiting fact check** or **No plain-language explanation yet** (only official data is shown). |
| **Explainer pages** (`#/bill/…`, `#/policy/…`) | Eight numbered sections in English and Spanish: 1 What happened · 2 In simple terms · 3 What the rule was before (only when verifiable) · 4 What would change · 5 Who could be affected · 6 Is this already law? · 7 Why it matters · 8 Sources, with the date each was checked. Bills also explain why they were introduced and show the live official status. |
| **Congress & Policy → Court rulings** | Links to official court decision sources (not tracked automatically) |
| **Congress & Policy → Agency news** | USCIS press releases from its official news feed, labeled as the agency's own announcements |
| **My Library** | Saved items, highlights, reading progress, and history |
| **Search** | A word search across chapters, key terms, bills, and policy documents |
| **Settings** (Aa button) | Text size, reading level, light / dark mode, language, private mode, and **Clear my data** |
| **Language** (globe button) | 12 languages, each shown in its own writing system (no flags). Arabic and Urdu switch the whole page to right-to-left. Your choice is remembered after a refresh. |
| **Track My Process** (`#/track`) | A searchable list of 96 immigration processes in 10 groups (visitor, student, temporary work, family, work-based green cards, green card applications, citizenship, humanitarian, diplomatic, other). Each is labeled as what it really is: a temporary visa, an immigrant visa, a petition, an application, a request, a status, a program, a court process, or a processing step. After you pick one, NewsLens asks only the optional questions that apply (filing date, citizenship, country of chargeability, USCIS office, embassy or consulate, priority date, inside or outside the U.S.). You can follow several processes (for you, your spouse, a parent…). |
| **Process dashboard** (`#/track/j/…`) | A flight-status board (status, how long you have waited, next step, office); a package-tracker timeline you mark yourself; processing time (the official estimate you copy from the official tool, how long you have waited, whether you are past the estimate); links to the official tracking tools; **"Why is my application taking so long?"** (see below); and your answers, which you can edit or delete. |
| **Explain It Simply** (`#/explain`, and on the home page) | 73 checked explanations of government, court, and immigration words. Each has: What does it mean? · How does it work? · An everyday example · Why should I care? · Learn more (library chapters and official sources). Understands spelling mistakes, abbreviations, synonyms, and questions like "What does it mean when a bill passes the House?". Underlined words across the site (Congress, petition, priority date, USCIS…) open a small explanation without leaving the page. |
| **Privacy** (`#/privacy`) | What NewsLens never asks for, what stays in your browser, the limits of anonymity (hosting logs, internet provider), private mode, and Clear my data. |

### "Why is my application taking so long?"

Like an airport board that says a flight is late because of weather, NewsLens shows what may be affecting a process, in three separate groups, and never claims a development caused your delay without direct evidence:

1. **Confirmed disruptions that match your answers.** Only items in `static/data/disruptions.json`, each written from an official source and checked by a second reviewer (today: the CDC entry suspension for people recently in the DR Congo, Uganda, or South Sudan, which matches only when your answers point to those countries). If none match, the page says exactly: "No verified explanation for your specific delay is currently available. The following developments may provide relevant context."
2. **Developments that may be related.** The official data NewsLens already downloads (Federal Register rules and presidential documents, USCIS news, bills in Congress, and the checked Daily Immigration News), matched to your process by its form numbers, visa codes, and keywords, then tagged by type of delay (backlog, regulation, court decision, entry restriction, staffing, fees, policy…). Each answers 8 questions: what happened, when, which categories (and why NewsLens matched it), who is affected, how it could affect processing times, whether it is ongoing, the original source, and when it was last verified. Filters: last 24 hours / 7 / 30 / 90 days / custom dates, government vs. independent journalism, agency, and type of delay. Criminal-enforcement press releases are left out because they are not about processing.
3. **Background reading:** related library chapters and Explain It Simply words.

If a source could not be loaded, the page says so and does not claim that nothing happened. A **Check for updates** button downloads the official sources again (on the local server).

### Processing times and official tools: what is automatic and what is not

USCIS processing times, Case Status Online, the Visa Bulletin, NVC timeframes, the immigrant-visa scheduling tool, and CEAC have **no free public data service that allows automatic downloads**, and their websites block automated requests (checked December 1, 2026: they return HTTP 403 to scripts). NewsLens therefore **does not copy their data or work around those blocks**. It links to each tool, explains what it shows, and lets you type the official estimate (in months) you see there; NewsLens then shows whether you are within or past that estimate. It never predicts an approval date or a decision, and it says that waiting longer than the estimate does not always mean something is wrong. You type receipt numbers only on the government's own websites.

Status labels: Within the published time · Past the published time · Documented disruption · Waiting for an appointment (your answer) · Visa line backlog (your answer) · Official time not available here · Not enough information.

### Languages and translations

- Interface text is in `static/i18n/<language>.json` (one file per language, about 1,400 strings including the process catalog, the timelines, and all 73 Explain It Simply entries). English is the original.
- **Every language other than English is labeled honestly**: Spanish was written with AI help and has not been reviewed by a professional translator; the other 10 languages are **machine translations made with Claude subagents** and are **awaiting review by a person**. The footer and the language menu show this, and no translation is called "reviewed".
- `tools/check_translation.py` (also run by the tests) checks every language file: no missing strings, every `{placeholder}` kept, and every form number, visa class, section number (221(g)), agency acronym, and number kept exactly as in English.
- **Not translated yet (Phase 2):** the 27 library chapters, the bill and policy explanations, and the Daily Immigration News summaries exist in English and Spanish only. In other languages NewsLens shows the English original with a clear notice ("This text is not translated into … yet"). Official government documents always stay in their original language.
- **Free local translation (optional, not installed):** open-source models that can run on a Mac for free include Argos Translate (`pip install argostranslate`, about 100 MB per language pair), Meta's NLLB-200 (distilled 600M) and Helsinki-NLP Opus-MT models (through the free `transformers` library). Any of them can produce a new `static/i18n/<code>.json`; the result must pass `tools/check_translation.py` and be labeled `machine_unreviewed`. Nothing is installed without your permission; the current files were produced once and are cached as plain files, so nothing is translated again at run time.

### Look and feel (Version 3.0 redesign, December 2026)

- **Palette:** warm ivory background (#F8F5EE), deep navy (#203A5B) for navigation, headings and buttons, muted gold (#C5A878) for accents. Every color is a token in `static/style.css`; dark mode redefines the tokens.
- **Type:** serif headings and reading text (Iowan Old Style / Palatino / Georgia, already on the device: no web fonts are downloaded), system sans-serif for buttons and labels.
- **Book covers:** each of the 9 books has its own cover color and an original line illustration drawn as inline SVG for NewsLens (no outside art or licenses).
- **Kinds of updates:** proposed legislation, enacted laws, agency regulations, proposed rules, court decisions, executive actions and agency notices each have their own color, icon and border style (for example dashed for proposals, solid for laws, double for court decisions), with a legend on the Congress & Policy and News pages.
- **Reader toolbar:** reading level, EN/ES, text size A−/A+, light/dark, save, and settings. On a phone it slides away while you scroll down and comes back when you scroll up.
- **Phone:** bottom navigation bar, buttons at least 44 px tall, no sideways scrolling at 375 px.
- The previous design is saved in git as the tag `v2.5-pre-redesign`.

## Where the information comes from

| Part | Source | How it stays current |
|---|---|---|
| Library chapters | Written from official sources (USCIS, EOIR, DOJ, statutes, Congress, the Constitution; a few clearly labeled nonprofits for Know Your Rights) and saved in `content/library/` | Each chapter shows its sources and a "last checked" date. Chapters that can change are marked **Time-sensitive**. They need to be re-checked by a person. |
| Bill status, sponsors, actions, official summaries | **GovInfo** Bill Status records (Library of Congress / Government Publishing Office). Free, no key. | Downloaded automatically, at most twice a day, or when you click **Check for updates**. |
| **Explanation library** (bills and policy documents) | One JSON file per item in `content/explanations/bills/` and `content/explanations/policy/`, written from the official text (bill text, Federal Register document, court orders) and then checked sentence by sentence by a separate reviewer. See `content/explanations/EXPLANATION_GUIDE.md`. | Each file records its sources, the date each was accessed, who checked it, and when. Since November 2026 each file also records a separate **legal-status check** (is it in effect today?: `confirmed`, `not_applicable`, or `unconfirmed`, with the date the records run through). The site shows **only** files whose content is `verified`; an `unconfirmed` legal status is shown with a warning. Every page says the check was an automated AI source check, not a lawyer's review. The live status block on bill pages updates on its own. |
| Policy updates | **Federal Register API**. Free, no key. | Downloaded automatically, like bills |
| Agency news | **USCIS News Releases RSS feed** (https://www.uscis.gov/news/rss-feed/23269) and **USCIS Alerts RSS feed** (https://www.uscis.gov/news/rss-feed/22984). Free, no key. | Downloaded automatically, like bills. Shown word for word, labeled as the agency's own announcements. |

Downloaded data is saved in `data/cache/` with the time it was fetched, and every page shows "Last verified with the official source: …". If the data is more than 24 hours old (because the last check failed), a warning appears. If the internet isn't available, NewsLens shows the last saved copy. If there is no saved copy, it says the data isn't available yet; it never makes anything up.

**Legislative status** comes only from the official action record. NewsLens shows "Signed into law" only when the record lists a Public Law number. A bill that passed one chamber is shown as "Passed House" or "Passed Senate", never as law.

## Optional: a free Congress.gov key (to find more bills)

Without a key, NewsLens follows its list of 12 bills. With a **free** Congress.gov API key, it also finds other recently active immigration bills on its own.

From the official Congress.gov API documentation (checked November 13, 2026):
- The key is **free**, from api.data.gov.
- The rate limit is **5,000 requests per hour**, far more than NewsLens needs.
- The shared "DEMO_KEY" allows only about 10 requests, so NewsLens doesn't use it.
- **Nothing in NewsLens costs money.**

1. Sign up at https://api.congress.gov/sign-up/. The key is emailed to you.
2. In the project folder, copy `.env.example` to a new file named `.env` (or open your existing `.env`), and add this line with your key:
   ```
   CONGRESS_API_KEY=your-key-here
   ```
3. Restart NewsLens.

Never paste the key into a chat or share the `.env` file.

## What is live, what is curated, what is simulated

| Type | What | How current |
|---|---|---|
| **Retrieved live from official sources** | Bill status, actions, sponsors, and official summaries (GovInfo); rules, notices, and presidential documents (Federal Register); USCIS press releases (USCIS feed); other bills (Congress.gov, only with your free key) | Checked automatically at most every 12 hours, or when you click **Check for updates**. Each page shows when it was last verified. |
| **Curated by hand** from official sources | The 27 library chapters; the explanation library (12 bills, 60 policy documents); topic list; court links | As of each file's "last checked" date (November 12–18, 2026). A person must re-check them. |
| **Built from official data by fixed rules** | "In simple terms" lines for policy documents; "Is this already a law?" and "What happens next?" for bills; the daily Featured reading | Follows the live data |
| **Simulated or demo data** | **None in the app.** Only the automated tests use small invented samples, labeled "TEST ONLY". | — |

## The public website (free, on GitHub Pages)

**Public address:** https://aluna4-source.github.io/newslens/

NewsLens is published for free with **GitHub Pages**, from the GitHub repository `aluna4-source/newslens`. It runs on GitHub's servers, so it works when your Mac is off, never "sleeps", and needs no paid service, API, or domain.

**How it works.** GitHub Pages can only serve files; it can't run the Flask server. So a GitHub Actions workflow (`.github/workflows/pages.yml`, free for public repositories) does this automatically **on every push to `main` and twice a day**:
1. runs the automated tests;
2. downloads fresh official data (GovInfo, Federal Register, USCIS), the same way the local server does;
3. runs `build_static.py`, which asks the real NewsLens server code for every piece of data and saves each answer as a file (`api/content.json`, `api/bills.json`, …). Only verified explanations are included, exactly as on the local site;
4. publishes the result to GitHub Pages.

Everything else (library, reading levels, English/Spanish, search, bookmarks, highlights, chapter completion) already runs in the visitor's browser, so it works the same. **Differences from the local server:**
- Official data updates **twice a day** (and on every push), not on demand. **Check for updates** shows the newest published copy. Every page still shows when the data was last verified, and warns if it is more than 24 hours old.
- Bookmarks, highlights, and progress are saved in each visitor's own browser.

**Not published:** `.env`, `.venv/`, `backup/`, `articles/`, `summaries/`, Claude Code's local settings (see `.gitignore`). No keys are needed. An optional free Congress.gov key can be added as a repository secret (**Settings → Secrets and variables → Actions → New repository secret**, name `CONGRESS_API_KEY`); it is used only during the build and never appears on the site.

**How to update the public website after you change NewsLens**
1. Make and test your changes on your Mac (`.venv/bin/python app.py`, then `.venv/bin/python -m pytest -q`).
2. In Terminal, in the project folder:
   ```bash
   git add -A
   git commit -m "Describe what you changed"
   git push
   ```
3. On GitHub, open the repository's **Actions** tab and watch **Publish NewsLens**. When it shows a green check (usually 1–3 minutes), the public site has the new version. Reload the page (it may take a few more minutes for browsers to see the change).

If the run fails (red ✗), the public site keeps the previous version. Click the run to see which step failed. A failed test stops publishing on purpose.

To rebuild without changing anything (for example, to fetch the latest official data right away): **Actions → Publish NewsLens → Run workflow**.

**Note:** GitHub pauses scheduled runs in a public repository after 60 days with no activity. If that happens, the site stays up but its data stops updating (the 24-hour warning will appear). Pushing any change, or clicking **Run workflow** / re-enabling the workflow on the Actions tab, restarts it.

*(`render.yaml` is an alternative setup for Render's free plan. It isn't used by the GitHub Pages site.)*

## Daily Immigration News: how it works (and what is automatic)

**Goal:** up to five new, verified, plain-language immigration news summaries per day, in English and Spanish. **Never invented, re-dated, or recycled**; fewer than five is published (with an explanation) when fewer real developments meet the standard.

| Part | Automatic? | How |
|---|---|---|
| Collecting official updates (Federal Register, USCIS news releases and **USCIS alerts**, bill actions) | **Yes**, free, every day | GitHub Actions twice a day; shown with real publication dates, newest first, in the agency's own words |
| Writing plain-language summaries (what happened, why it matters, who's affected, background, legal status) in EN + ES | **No** | Done in Claude Code with the `/newslens-daily-news` skill: a writer subagent drafts from primary sources, a different checker subagent verifies or rejects |
| Checking rules (7-day freshness window, no duplicates across the archive, max 5/day, official primary source, reporting labeled as reporting, EN/ES numbers match, checker ≠ writer) | **Yes** | `news.py` and `tests/test_news.py`; GitHub refuses to publish if a test fails |
| Publishing and the archive | **Yes**, after you upload | Stories live in `content/news/<date>/`; every edition stays in the archive |

**Can five AI-written articles per day be fully automatic for free?** Not reliably. GitHub Actions has no built-in AI model. Writing summaries automatically would need an AI provider (an API key, usually paid, or a free tier with usage limits and terms that may not allow this use), and it would skip the independent checking that caught real errors in every batch of drafts. NewsLens therefore automates the free, reliable parts (collection, ordering, validation, publishing), and the writing and checking happen when you run `/newslens-daily-news` in Claude Code, which uses the Claude plan you already have and needs your Mac on for that step only. The public site itself stays up and keeps updating official data with your Mac off.

**To publish an edition:** in Claude Code, in this project, run `/newslens-daily-news`, review the result, then upload (see "How to update the public website").

## How to test the main features yourself

1. **Home:** **Daily Immigration News** shows the edition date and "5 of 5 daily summaries published" (or an honest note if fewer). Open a story: 6 numbered sections, sources, verified date. Click **Previous days** for the archive. **Congress & Policy Updates** shows publication and effective dates separately.
2. **Library → Understanding Asylum → Chapter 1:** switch **Simple / Standard / Detailed** (the text changes), then use the **globe** button to switch language.
3. **Highlight:** select a few words in the chapter and click **Highlight**. Then click the yellow text and **Remove highlight**.
4. **Save:** click **Save**, then open **My Library**. The chapter is listed. Remove it there.
5. **Progress:** scroll to the end of a chapter. "Chapter complete ✓" appears, and the chapter gets a check mark in its book.
6. **Refresh the page (Command-R):** your level, language, saved items, and highlights are still there.
7. **Congress & Policy → Bills:** click **Explain in simple terms** on a bill, and use the Status filter "Passed House". None of those should say "law".
8. **Explainer pages:** in **Bills**, click **Read the explanation** on H.R. 1689; check the 8 numbered sections, the live status block, and the sources with "checked on" dates. Switch to **ES**. In **Agency rules & notices**, open the student-visa rule (2026-14439: "on hold by court order") the public charge rule (2026-14539, now verified, with its court status dated), and the birthright citizenship order (2026-16403), which must show the **Legal status unconfirmed** warning (what is uncertain, what would confirm it, records checked through Oct 20, 2026) above its explanation. The *Agency rules & notices* tab should say "Checked plain-language explanations: 56 of 56 (legal status unconfirmed: 6)" and the *Executive actions* tab "4 of 4 (legal status unconfirmed: 1)": 7 unconfirmed in total.
9. **Search:** try the suggested questions.
10. **Phone size:** make the browser window narrow (375 px). The bottom navigation bar appears, nothing is cut off, and there is no sideways scrolling. In a chapter, scroll down: the reading toolbar slides away; scroll up and it comes back.
11. **Explain It Simply:** on the home page type "congres" (misspelled), "What does it mean when a bill passes the House?", "visa buletin", "RFE", and "pizza recipe" (should say there is no checked explanation). Click an underlined word in a chapter: a small explanation opens.
12. **Track My Process:** search "I-130" or "H-1B" in the list, choose a process, add a filing date, and click **Start following**. Mark a step as done. In "Processing time", type an official estimate (for example 6 months) and see the status change. In "Why is my application taking so long?", try the date and source filters. Choose B-2 with citizenship "Congo - Kinshasa" to see a documented disruption.
13. **Languages:** choose العربية or اردو (the page becomes right-to-left), then 中文, हिन्दी, বাংলা, Русский. Search Explain It Simply in that language. Refresh: the language stays.
14. **Privacy:** Settings → Private mode, open a chapter and save it, turn private mode off: nothing was kept. Then **Clear my data**.

## Privacy

- No account, no name, email, phone, password, receipt number, A-number, passport number, Social Security number, or address is ever asked for. No cookies, analytics, ads, tracking scripts, or downloaded fonts.
- Bookmarks, highlights, progress, settings, language, and followed processes are saved **only in your browser on this device** (in localStorage). They are never sent anywhere. **Settings → Clear my data** (or My Library → Clear all my data) erases them all.
- **Private mode** (Settings or the Privacy page) saves nothing at all while it is on, and forgets everything done in it when it is turned off or the tab is closed.
- Searches and Explain It Simply questions are answered on your device; they are not saved, not put in the page address, and not sent to any AI service.
- The local server does not write a log line for each request (only warnings and errors). **Limits:** like any website, the host (GitHub Pages for the public site) can see visitors' IP addresses and which files they request, and an internet provider or employer may see that someone visited NewsLens. The Privacy page explains this in plain words.
- The NewsLens server only listens on your own computer (127.0.0.1). When it downloads official data, it contacts govinfo.gov, federalregister.gov, and uscis.gov (and api.congress.gov if you added a key).

## Running the automated tests (free, no internet needed)

```bash
.venv/bin/python -m pytest -q
```

The tests check that every explanation file is complete, bilingual, sourced, and not just a restated title; that only verified explanations reach the website; the four label states and the separate legal-status check (an unconfirmed item must say what is uncertain and needed, and may never say it is in effect); that no AI check is recorded as a lawyer's review; that an explanation never calls a bill a law unless the official record lists a Public Law number; legislative status rules (for example, "passed one chamber" is never "law"), policy status labels, that every chapter has all three levels in both languages plus sources, and the website's data endpoints.

## Files

| File / folder | What it does |
|---|---|
| `app.py` | The web server |
| `build_static.py`, `.github/workflows/pages.yml` | Build and publish the public GitHub Pages site |
| `requirements.txt`, `requirements-dev.txt`, `.python-version` | Python packages and version (website / development) |
| `render.yaml` | Optional alternative host settings (Render); not used by GitHub Pages |
| `sources.py` | Downloads and saves official data (GovInfo, Federal Register, optional Congress.gov) and works out each bill's status |
| `content.py` | Loads and checks the library content |
| `content/library/*.json` | The library books (English and Spanish, three levels each) |
| `content/bills/watchlist.json` | The bills NewsLens follows |
| `explanations.py` | Loads and checks the explanation library, including the legal-status check; decides each item's state (`not_written`, `awaiting_review`, `status_unconfirmed`, `verified`); unchecked text is never sent to the website |
| `news.py`, `content/news/` | Daily Immigration News: the validator and the archive (one folder per day; rules in `content/news/NEWS_GUIDE.md`) |
| `.claude/skills/newslens-daily-news/` | The Claude Code skill that writes and checks a day's edition |
| `content/explanations/` | The explanation library (one file per bill or policy document) and `EXPLANATION_GUIDE.md` (how to write, check, and update one) |
| `content/CONTENT_GUIDE.md` | Rules for writing or updating content (accuracy, levels, Spanish, format) |
| `templates/index.html`, `static/` | The website (HTML, CSS, JavaScript; no outside libraries) |
| `static/i18n/<language>.json` | All interface text, one file per language (12), each with an honest `_meta.status` (original / AI-written / machine translation awaiting review) |
| `static/data/processes.json` | The Track My Process catalog: 96 processes, their type (visa, petition, application…), forms, agencies, timelines, which questions to ask, and the official tools |
| `static/data/glossary.json` | The Explain It Simply knowledge base: 73 entries with related chapters and official sources (the wording is in the language files) |
| `static/data/disruptions.json` | Documented disruptions, each from an official source and checked; the only items NewsLens may call "confirmed" |
| `tools/check_translation.py` | Checks a language file against English (missing text, placeholders, form numbers, visa codes, numbers) |
| `tests/` | Automated tests |
| `PRODUCT_AUDIT.md` | Feature-by-feature audit: what was tested, what was fixed, what's still limited |
| `CONTENT_REVIEW.md` | The fact-check of all 27 chapters, and the spot-checks for you |
| `content/FACT_CHECK_GUIDE.md` | The written procedure every fact-checker and fixer followed |
| `backup/v1.1-article-summarizer/` | A full copy of the previous version (the article summarizer) |
| `library.py`, `summarizer.py`, `prompts.py`, `tools/` | Code from the previous version, kept for reference and its tests |

## Limitations (please read)

- **Content must be re-checked by a person.** Chapters were researched from official pages on November 12, 2026. Some official sites blocked automated reading, so a few facts were left out rather than guessed. Time-sensitive chapters (for example DACA, asylum policy, birthright citizenship) can go out of date quickly.
- **Explanations and their limits.** As of November 18, 2026, all 72 tracked items have a content-checked explanation (12 bills, 60 Federal Register documents; see CONTENT_REVIEW.md Part E for the November audit). **7 show "Legal status unconfirmed"** because court records NewsLens could read don't settle whether they are in effect today, among them the birthright citizenship order (2026-16403). Confirming them needs the full court dockets (PACER) and a lawyer. New Federal Register documents appear automatically labeled "No plain-language explanation yet" until one is written and checked. Every explanation was written and checked by Claude agents against official sources; **none has been reviewed by a lawyer**, and a "confirmed" legal status only means no change was found in the records searched through the date shown.
- **NewsLens doesn't track lawsuits or court orders automatically.** The Court rulings tab links to official court sources.
- **NewsLens doesn't track later changes to a policy automatically.** The "Federal Register effective date" label is the date printed in the document; a court may have delayed or blocked it since (for example, the student-visa rule 2026-14439 was postponed by a court on September 14, 2026). Verified explanations describe known court orders as of their "checked on" date.
- **Only the followed bills have plain-language explanations.** Bills found automatically with a Congress.gov key show the official summary instead.
- **Official titles, actions, and summaries are in English only.** The Spanish interface says so wherever that text appears.
- **Search is a word search**, not an AI assistant or a lawyer.
- The Spanish content was written carefully but hasn't been reviewed by a professional translator yet.
