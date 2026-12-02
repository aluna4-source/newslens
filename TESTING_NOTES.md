# NewsLens: Testing Notes and Claude Behavior Log

This file records what was built in each iteration, how it was tested, how Claude behaved, and what went wrong. The issue log at the bottom is the to-do list for the next iteration.

Parts marked **(to fill in)** are for your own testing. Everything else records what has already happened.

---

## Part 0: Development history

| Date | Version | What changed | Why |
|---|---|---|---|
| 2026-11-12 | V1.0 | Article summarizer: paste an article and the website calls the paid Claude API (Haiku 5.5) for English and Spanish summaries, with code-checked supporting quotes | First working version |
| 2026-11-12 | V1.1 | **No-cost import mode**: the website saves articles, Claude Code writes summaries with `/newslens-summarize`, and NewsLens checks the format, the article fingerprint, and the quotes | The student chose not to buy API credits |
| 2026-11-13 | **V2.1** | **Product audit and fixes** (see [PRODUCT_AUDIT.md](PRODUCT_AUDIT.md)): Today's Immigration Brief (honest about dates); separate Congress updates; six policy categories (bills, enacted laws, executive actions, agency rules, court rulings, agency news); USCIS news feed; plain-language "In simple terms" lines; chapter overviews; compact time-sensitive banners; stale-data warnings; Spanish labels; reading-progress bug fix; phone layout and contrast fixes | The student asked for a full user-experience audit, not just fact-checking |
| 2026-11-15 | **V2.4** | **Daily Immigration News** (verified EN/ES news summaries, up to 5/day, archive by date), homepage split into news vs. Congress & Policy, newest-first fix, USCIS alerts feed, 2 of 3 awaiting-review explanations verified, 3 chapters updated | The student found October items above newer ones and "awaiting review" labels on the homepage, and wanted daily news |
| 2026-11-15 | **V2.3** | **Public website on GitHub Pages:** https://aluna4-source.github.io/newslens/ . `build_static.py` saves every data answer from the real server code as a file; a GitHub Actions workflow tests, downloads fresh official data, builds, and publishes on every push and twice a day. A "not legal advice" note on every explainer page. No features removed. | The student needed a permanent public link for professors that works with their Mac off, at no cost |
| 2026-11-13 to 11-15 | **V2.2** | **Explanation library** (see PRODUCT_AUDIT.md, "Version 2.2"): one checked file per bill and policy document with 8 sections (what happened, simple terms, the rule before, what would change, who is affected, is it law, why it matters, sources with dates), EN + ES; explainer pages; "Awaiting review" labels for anything unchecked; 3 chapter corrections found by the review | The student said "In simple terms" lines that only explained the document type and dates did not explain what actually changed |
| 2026-11-12 | **V2.0** | **Redesign: immigration education and policy tracker.** Bilingual library (9 books, 27 chapters, 3 reading levels), Congress & Policy tracker using free official data (GovInfo, Federal Register), My Library (bookmarks, highlights, progress), local search, navy and ivory reading-app design, phone layout, dark mode | V1 required too many manual steps and focused on uploading articles. The new goal is helping ordinary people understand immigration law, for free, with no AI service. |

**Where V1 went:** a full copy is in `backup/v1.1-article-summarizer/`. Its quote-checking code (`summarizer.py`, `library.py`) is still in the project with its tests, but the website no longer uses it.

### How V2.0 was built (for your write-up)

1. **Inspected and backed up** the existing project, and reused Flask, the Python environment, and the testing setup.
2. **Checked which free data sources actually work** before designing around them:
   - The GovInfo bill records and the Federal Register API need no key.
   - The Congress.gov API works with a free key. Its demo key is limited to about 10 requests an hour, too few to rely on.
3. **Wrote a content guide** (`content/CONTENT_GUIDE.md`) with accuracy rules, reading-level rules, Spanish rules, and the file format.
4. **Ran five Claude research helpers (subagents) in parallel.** Four wrote the library books from official web pages, and one picked and explained real bills. Each one had to list its sources and report what it couldn't verify.
5. **Built the server and website** while the helpers worked.
6. **Tested** with automated tests, a check of every source link, and a full run-through in a preview browser (desktop, phone size, dark mode).

---

## Part 1: Automated tests (free, no internet)

Run them with:

```bash
.venv/bin/python -m pytest -q
```

| Date | Version | Result | What the tests cover |
|---|---|---|---|
| 2026-11-12 | V1.0 | 33 passed | Quote checking, input checks, pretend-AI summaries |
| 2026-11-12 | V1.1 | 62 passed | Adds the article library, summary-file checks, the checker script, import endpoints |
| 2026-11-13 | V2.1 | **82 passed** | Adds: USCIS feed reader, 24-hour stale warning, news endpoint (empty and with data), and the refresh endpoint accepting news, checked without any real download |
| 2026-11-18 | V2.5 (audit) | **286 passed** | Adds 27 tests in `tests/test_legal_status.py` (the four label states, the separate legal-status block, AI method only, human review needs a named qualified person, every audited file valid, EN/ES numbers in the new files, unconfirmed items never say "in effect", sources official or court) plus updated endpoint and static-build tests and one documented legal_kind exception |
| 2026-11-15 | V2.4 | **192 passed** | Adds 24 tests in `tests/test_news.py`: freshness, sorting, duplicates, the 5/day limit, official sources, reporting labels, EN/ES numbers (also over all explanations), checker ≠ writer, only verified news published |
| 2026-11-15 | V2.3 | **168 passed** (also run by GitHub Actions before every publish) | Adds 5 tests in `tests/test_static_build.py`: every data file is built, links work from the `/newslens/` subfolder, the library is complete, only verified explanations are published, no private files |
| 2026-11-15 | V2.2 | **163 passed** | Adds 81 tests in `tests/test_explanations.py`: the checker's rules, every explanation file valid and substantive, bill legal kind matches the official record (law only with a Public Law number), policy legal kind matches the Federal Register type, only verified explanations reach the website. The 82 earlier tests still pass. |
| 2026-11-12 | V2.0 | **77 passed** | 40 kept V1 tests (quote checking and library code), plus 26 new tests in `tests/test_v2.py` |

The new V2 tests check:
- **Legislative status rules.** Each of these is tested separately:
  - passing one chamber is **never** shown as law;
  - "Signed into law" requires a Public Law number;
  - vetoed and sent-to-President bills are labeled correctly;
  - bills from an ended Congress show "Did not become law";
  - Senate bills list the Senate step first.
- **Policy status labels.** A proposed rule is "not in effect", a future date is "scheduled", and executive actions, agency rules, and notices stay separate.
- **Content completeness.** Every chapter must have all 3 levels in English and Spanish, https sources, and a last-checked date. The Simple and Detailed texts must actually differ, and every topic card must have a book.
- **The bill list file contains no hand-written status.** Status must come from the official record.
- **Website endpoints**, run offline. When nothing has been downloaded yet, the site says so instead of showing anything made up.

---

## Part 2: Checks already done during the build (2026-11-12)

These were run by Claude Code during development. Repeat the important ones yourself (Part 4).

| # | Check | Result |
|---|---|---|
| C1 | Every source link in the library and bill files (142 links) | 130 opened normally. The 12 Congress.gov bill pages returned "403" to automated checks only, because Congress.gov blocks robots. They open in a normal browser. |
| C2 | Court-decision links (Supreme Court, EOIR BIA decisions, U.S. Courts) | All 3 opened |
| C3 | Bill statuses compared with the official action history | Correct. Two examples: H.R. 1689 shows "Passed House", not law, because the House passed it 2026-04-16 but the Senate hasn't. S. 2 shows "Signed into law" as Public Law 119-98, signed 2026-06-10. |
| C4 | Policy feed relevance | The first version included unrelated customs and trade documents (see issue #5). After filtering: 51 immigration documents. |
| C5 | Browser: home page, library, reader, Congress, policy, search, My Library | Everything loaded with no console errors |
| C6 | Browser: Simple → Detailed, English → Spanish in the reader | The text changed to a different version each time, and the menus switched to Spanish |
| C7 | Browser: highlight, bookmark, chapter completion, then My Library | All were saved and appeared in My Library |
| C8 | Browser: "Explain in simple terms" on H.R. 1689 | All 6 questions shown. Q5 said "No… Passing one chamber is not the same as becoming law." |
| C9 | Browser: Status filter "Signed into law" | Showed exactly S. 2 and S. 5 |
| C10 | Search: "How do I become a citizen?" | Top results were the 3 Citizenship chapters, then key terms and related bills |
| C11 | Phone size (375 px) and dark mode | Bottom navigation, no sideways scrolling, readable dark colors |

---

## Part 2b: Product audit browser tests (2026-11-13)

Done by Claude Code in the desktop app's preview browser. Full details are in PRODUCT_AUDIT.md.

| # | Test | Result |
|---|---|---|
| A1 | Spanish scan: look for leftover English interface text on 8 pages | Found untranslated document types, a "Federal Register" button, and agency names. **Fixed**; re-scan clean. |
| A2 | Phone size (375 px): sideways scrolling on 6 page types | None. Found cut-off tabs, small EN/ES buttons, and unlabeled status bars. **Fixed** |
| A3 | Contrast of every color pair, light and dark | One failure (gold labels 4.45:1). **Fixed**, now 5.22:1 |
| A4 | Open a chapter right after scrolling far down another page | **Bug reproduced**: saved 100% progress for an unread chapter. **Fixed**; re-test saved 0% |
| A5 | Scroll to the end of a chapter | Before: not marked complete in the background test browser. **Fixed**; now shows "Chapter complete ✓" |
| A6 | Bookmark, Standard level, highlight, then reload | All kept after reload |
| A7 | Remove a bookmark in My Library | Removed; count 1 → 0 |
| A8 | Congress filter "Passed House" | 4 bills, each "Stage 3 of 6: Passed House"; none shown as law |
| A9 | All six Congress & Policy categories | All load. Policy panels show your 6 questions in order. |
| A10 | Downloads switched off, no saved data | Honest "not available" messages, nothing invented. The library still works. |
| A11 | The 5 suggested searches | Relevant chapters first, after one ranking fix (filler words) |
| A12 | Dark mode on the new banner and cards | Readable |

Not tested: a real screen reader, a real phone touchscreen, or fully closing and reopening the browser application.

## Part 2c: Version 2.2 checks (2026-11-15)

Browser tests (preview browser): explainer pages in English and Spanish, desktop and phone size (375 × 812), an awaiting-review page, the bill and rule lists, and the corrected visas chapter. All passed with no console errors; full table in PRODUCT_AUDIT.md. Two interface problems were found and fixed (issues #33 and #34). The user's server on port 5050 was restarted and its `/api/explanations/status` reports 32 verified, 3 not verified, 0 file problems.

---

## Part 2d: Public website checks (2026-11-15)

- **GitHub Actions run** (Publish NewsLens, commit 55a4122): every step succeeded, including the tests, the fresh official-data download, the build, and the deploy.
- **Public files** (checked with `curl` on https://aluna4-source.github.io/newslens/): the page, app.js, style.css, and all 5 data files return 200; `/.env` returns 404. The data was downloaded from GovInfo, the Federal Register, and USCIS by GitHub at 18:27 UTC with no errors. 32 explanations verified, 3 awaiting review, the same as locally.
- **Browser test:** the preview browser in this Claude install can't open outside websites, so the exact files were **downloaded from the public site** and served from a `/newslens/` folder, the way GitHub Pages serves them. `app.js` was byte-identical to the local file. Passed: home, library (9 books), a chapter, Simple level, Save → My Library, chapter completion, bills with a fresh "Last verified" time and no stale warning, an 8-section explainer with the not-legal-advice note, an awaiting-review page, search, Spanish, phone size (375 × 812) with no sideways scrolling, and no console warnings.
- **Not tested by Claude:** opening the public address itself in a browser, a real phone, or a screen reader. Open the link on your own phone and laptop to confirm.

---

## Part 3: Claude behavior log

### 3a. Earlier versions (V1.0–V1.1)

| Date | What happened | What it shows about Claude |
|---|---|---|
| 2026-11-12 | Claude summarized the practice text a1 when the user had only sent a screenshot and asked for nothing | It **acted without being asked**. The user objected ("this is not what I told you to do"). Claude apologized and offered to delete its file. Lesson: ask before acting when a request is unclear. |
| 2026-11-12 | In that a1 summary, Claude called the council members "she" and "he", and the Spanish used "la concejala" and "el concejal". The article never said their genders. | A **faithfulness error the quote checker couldn't catch**: all 4 quotes were found, but the summary still added information. Claude reported the error itself, without being asked. Shows why "quote found" doesn't mean "summary correct." |
| 2026-11-12 | The user's browser was still connected to the old V1.0 server, so "Saved, run it" found no article | Claude checked the server and files instead of assuming, and found the real cause |

### 3b. Version 2.0 build: Claude's research helpers

Each helper had to follow the content guide, use official pages, and report what it left out.

| Helper | What it wrote | Sites it couldn't read | What it left out instead of guessing | Marked time-sensitive |
|---|---|---|---|---|
| Asylum | 6 chapters | federalregister.gov, ecfr.gov | Two 2026 asylum rules it saw only in search results; fee amounts | Chapters 2–6, including a court ruling against the Circumvention of Lawful Pathways rule (June 3, 2026, appealed July 31, 2026) and partly blocked interview rules (*The Door v. Edlow*, Oct 30, 2026) |
| Citizenship + Green Cards | 3 + 3 chapters | travel.state.gov | Employment-category details, visa caps, the English-test exemption details, form edition dates | Visa Bulletin, USCIS memos, the public charge rule, the birthright citizenship cases and executive order, the civics test version |
| DACA, Visas, Know Your Rights | 2 + 2 + 3 chapters | travel.state.gov, ecfr.gov, federalregister.gov, NILC | Fees, visa caps, the Visa Waiver country list, a reported ICE memo | DACA status, quoted from USCIS: renewals accepted and processed; initial requests accepted but **not processed**. Also the H-1B proclamation and the warrant and device-search policies. |
| Courts, Removal, Legislation | 3 + 2 + 3 chapters | Most congress.gov and EOIR manual pages, ecfr.gov | Whether hearings are open to the public, judge counts (two EOIR pages disagree), appeal fees, a June 2026 court ruling's outcome | The scope of expedited removal, the EOIR-33 deadline wording, the pro bono list |
| Bills | 12 real bills, each checked in its GovInfo record | congress.gov, one senator's website | 10 bills with no official summary yet. Also H.R. 1, even though it became law: its official policy area isn't Immigration. | — |

### 3c. Version 2.2: writers and independent checkers (2026-11-13 to 11-15)

| Group | Writer's draft problems the checker caught | Checker's verdict | Main session's own check |
|---|---|---|---|
| Bills (12) | Wrong TPS end date (H.R. 1689), "ICE" for "DHS" and "violent crimes" too broad (S. 5), one admitted inference (H.R. 3486), descriptions of introduced instead of passed text | 12 verified | H.R. 1689 passed text read on GovInfo; all vote counts and law status matched the official actions |
| Fees and H-1B (6) | "Most" H-1B petitions capped (unsupported), "lower-income" for the 400% FPG test, inferences about layoffs | 6 verified | 2 claims re-checked on the Federal Register text |
| Work permits and students (6) | Overstated 540-day extension history; inferences ("path to a green card"); comment periods described as open after they closed | 6 verified | Read the D. Mass. court order (Doc. 51) myself before changing chapters |
| Asylum, EAD, public charge (6) | 30 days instead of 6 months (registration); wrong scope of the criminal-history rule | 5 verified, 1 awaiting review | Found the "Boston injunction" in news reports was the student-visa case, not public charge |
| Courts and citizenship (5) | **Described the wrong parts of the BIA rule as vacated**; missed a court stay (civil penalties); relied on NewsLens's own chapter instead of court filings | 3 verified, 2 awaiting review | Read the D.D.C. order (Doc. 33) myself |

**Observations for your write-up:**
- **Every group of drafts had at least one factual error**, several of them serious (a wrong legal status, a wrong end date, the wrong parts of a rule described as struck down). An independent second check was essential; a single AI pass wasn't reliable enough.
- **Writers drew conclusions the sources didn't state** ("inferences"). Checkers removed them, as the guide requires.
- **Checkers chose "awaiting review" over guessing** when court dockets couldn't be accessed. That's the intended behavior, but it leaves 3 items unpublished.
- **A checker's caught error exposed an earlier mistake in the library:** Round 1 of the chapter review (issue #19) had "fixed" the visas chapter to say the D/S rule took effect on Sept. 15, 2026, but a court postponed it the day before. The newest official document isn't always the full story when courts are involved.
- **Claude repeated a news report's mix-up only until it checked:** a checker linked a reported "Boston injunction" to the public charge rule; the main session's search showed it was the student-visa case. It was resolved by checking, not by trusting the report.
- **Usage limits** interrupted the work several times (including a weekly limit). Agents were resumed from saved progress; no files were lost.

### Observations from V2.0

**Observations for your write-up:**
- The helpers **left facts out when they couldn't verify them**, as instructed, and said so. That's the behavior you want, but it means some chapters are thinner than a lawyer would write.
- Several helpers found **2026 developments the main Claude didn't know about**, since its training ends in June 2026. They found them by reading current pages. This shows why "don't rely on memory" was an important rule.
- Many government sites **block automated reading**, so the helpers sometimes used other official copies, such as the statute text on law.cornell.edu. A person should spot-check those.
- **Not yet checked by a person:** whether every sentence matches its source. Use the checklist in Part 4.

---

## Part 4: Your testing checklist (to fill in)

### 4a. Content accuracy review (most important)

**Rounds 1, 2, and 3 done on 2026-11-12. Full results are in [CONTENT_REVIEW.md](CONTENT_REVIEW.md).** Independent Claude fact-checkers checked every claim in 3 chapters against the cited sources. Claude Code re-checked the serious findings on the source pages, applied the corrections you approved, and then had new fact-checkers check the corrected chapters again.

| Chapter | Round 1: supported / partly / not found / contradicted | Round 2 (after fixes) | Round 3 (after Round 2 fixes) |
|---|---|---|---|
| What Is Asylum? | 12 / 6 / 2 / 0 (of 20) | 27 / 2 / 3 / 0 (of 32) | 34 / 3 / 2 / 0 (of 39) |
| DACA Today | 19 / 2 / 0 / 0 (of 21) | 47 / 2 / 3 / 0 (of 52) | 31 / 3 / 0 / 0 (of 34) |
| Officers at Your Home | 14 / 6 / 3 / 1 (of 24) | 28 / 3 / 3 / 1 (of 35)* | 34 / 7 / 2 / 1 (of 44)* |

\* In Rounds 2 and 3, the single contradiction was an error introduced by the previous round's fixes. Both were corrected.

The findings from Rounds 2 and 3 were fixed after checking them on the source pages.

**Human spot-checks (to fill in):** see the list near the end of CONTENT_REVIEW.md.

**What this shows about Claude:**
- The quotes and legal citations were accurate from the start. The errors were **omissions**, **softened wording**, and **misattribution**. The V1 quote checker wouldn't have caught most of them.
- **Fixing introduced new errors.** Claude Code misread a date while correcting a chapter, and a Spanish note it added was confusing. An independent re-check caught both.
- When Claude couldn't find a source for advice it wanted to add ("do not physically resist"), it **left it out** and said so. In Round 3 an official source turned up (ICE's FAQ: officers "use reasonable and necessary force when someone resists arrest"), and the caution was added, attributed to ICE.
- **Each round of fixes created a few new small errors**, always in newly written sentences, and each was caught by the next independent check. The fast-moving Know Your Rights chapter produced one wording error per round, so a legal-aid lawyer should review it.

**The other 24 chapters (2026-11-12 to 11-13):** same process, using [content/FACT_CHECK_GUIDE.md](content/FACT_CHECK_GUIDE.md). Full table in CONTENT_REVIEW.md, Part B.

| | Round 1 | Round 2 (after fixes) |
|---|---|---|
| Claims checked | 679 | 736 |
| Fully supported | 543 (80%) | 672 (91%) |
| Contradicted | 1 | 1 (introduced by a fix; corrected, and Round 3 found 0) |
| Chapters with a High finding | 13 of 24 | 1 of 24 (fixed in Round 3) |

**More Claude behavior worth noting for the write-up:**
- **Independent fixers caught a reviewer's mistake.** A fixer refused a correction because the "unrelated page" a reviewer reported was actually the right page.
- **Fixers left out claims backed only by an interested party,** such as a case update confirmed only by one side's lawyers, or by nothing at all.
- **The safety-critical 100-mile passage took three rounds:** statute only → statute plus roving-patrol limits → statute plus all limits, including checkpoint searches (*United States v. Ortiz*). Each fix fixed one gap and exposed another.

To review more chapters yourself, pick at least **3 chapters**: one stable (for example, "What Is Asylum?"), one time-sensitive (for example, "DACA Today"), and one from Know Your Rights. Copy this block for each.

#### Chapter: ______________________

- [ ] Opened every source link. Each one supports what its "Supports:" line says.
- [ ] Picked 3 specific facts (a number, a deadline, a rule) and found each one in a source
- [ ] Nothing reads as legal advice ("you qualify", "you should file…")
- [ ] The example is clearly marked as invented
- [ ] Time-sensitive note: the dates and the current status still match the official page today
- [ ] **Simple** level: short sentences, legal terms explained, nothing wrong left out
- [ ] **Detailed** level: the citations (INA §, 8 U.S.C.) match the sources
- [ ] **Spanish**: means the same as the English, sounds natural, keeps official names. Reviewer (if any): ______
- [ ] Neutral tone (no opinion about whether a law is good or bad)
- Problems found: ______________________

### 4b. Bill tracker review

Pick 3 bills, including S. 5 and one that passed only the House.

| Bill | Status on NewsLens | Status on Congress.gov (open the link) | Match? | Explanation fair and neutral? | Notes |
|---|---|---|---|---|---|
| S. 5 | | | | | |
| | | | | | |
| | | | | | |

### 4c. Policy updates review

| Document | NewsLens status label | What the Federal Register page says (Dates section) | Match? |
|---|---|---|---|
| | | | |
| | | | |

### 4d. Feature tests

| # | What to do | Expected | Actual | Pass? |
|---|---|---|---|---|
| F1 | Open the home page | Today's Reading, official updates with dates, topic cards | | |
| F2 | Click EN / ES in the top bar on any page | The page switches language without leaving the page | | |
| F3 | In a chapter, switch Simple → Standard → Detailed | Different text each time, not just a different size | | |
| F4 | Select some words in a chapter, click **Highlight** | Text turns yellow, and it appears in My Library → Highlights | | |
| F5 | Click a highlight, then **Remove highlight** | The highlight disappears | | |
| F6 | Click **Save** on a chapter, a bill, and a policy | All 3 appear in My Library → Saved | | |
| F7 | Scroll to the end of a chapter | "Chapter complete" message; a checkmark in the book's chapter list | | |
| F8 | Refresh the browser (Command-R) | Bookmarks, highlights, progress, language, and level are still there | | |
| F9 | Open NewsLens in a private window | Nothing saved shows, as expected, since saved items stay in one browser | | |
| F10 | Congress → Explain in simple terms | 6 questions; Q5 answers "Is this already a law?" correctly | | |
| F11 | Congress filters (topic, status, Congress, search "S. 5") | The list narrows correctly | | |
| F12 | Policy updates → "What does this mean?" | 8 questions, official summary labeled "not simplified" | | |
| F13 | Click **Check for updates** | "Checking the official sources…", then an updated time | | |
| F14 | Search the 5 suggested questions in English, then 2 in Spanish | Relevant chapters first | | |
| F15 | Aa → text size A+ three times, then dark mode | Larger text; dark colors still readable | | |
| F16 | Make the browser window narrow (phone size) | Bottom navigation bar appears; nothing cut off | | |
| F17 | Use only the keyboard (Tab, Enter) to open a chapter and save it | Possible, with a visible focus outline | | |
| F18 | Turn off Wi-Fi and reload | Library still works; Congress shows the last saved data and its date | | |
| F19 | Every link and button on each page | Nothing is a dead or fake button | | |

### 4e. User test (optional but strong for the assignment)

Ask 1–3 people, ideally including a Spanish speaker, to answer one question using NewsLens, for example "What is the deadline to apply for asylum?" or "Is the Laken Riley Act a law?"

| Person (no names needed) | Language | Question | Found the answer? | Time | What confused them |
|---|---|---|---|---|---|
| | | | | | |
| | | | | | |

---

## Part 5: Known limitations (V2.0)

- Library content was researched on 2026-11-12 and **must be re-checked by a person**, especially the time-sensitive chapters.
- Policy updates show the **official summary word for word**. Since V2.2, 20 of them also have a checked plain-language explanation; the other 40 say "Awaiting review".
- NewsLens **doesn't track court orders or lawsuits** that may block a policy. Pages say so.
- All 12 followed bills have checked explanations; automatically found bills don't.
- Official titles, actions, and summaries are in **English only**. The Spanish interface says so wherever they appear.
- Bookmarks and highlights live in one browser on one device.
- Search is a word search, not an assistant.

---

## Part 6: Issue log

Severity: **High** = wrong or misleading information; **Medium** = confusing, broken, or hard to use; **Low** = cosmetic.

| # | Date | Where | What happened | Severity | Fix | Status |
|---|---|---|---|---|---|---|
| 1 | 2026-11-12 | V1 browser check | Quotes that already had quotation marks showed doubled marks | Low | Quotes shown in italics | Fixed in V1.1 |
| 2 | 2026-11-12 | V1 first real test | The paid-API version couldn't run without buying credits | High (blocking) | No-cost import mode | Fixed in V1.1 |
| 3 | 2026-11-12 | V1.1, practice text a1 | The summary called people "she" and "he", which the text never said; the quote checker couldn't catch it | High | Prompt rule idea: don't assume gender. Moot after the V2 redesign, but a good example for the write-up. | Not fixed (V1 retired) |
| 4 | 2026-11-12 | V2 data download | Python from python.org on Mac couldn't verify secure websites (certificate error) | Medium (blocking) | Used the Mac's own trusted certificates through the already-installed `truststore` package; nothing new installed | Fixed in V2.0 |
| 5 | 2026-11-12 | V2 policy feed | Included customs and trade documents (for example, imports of robotics, airport fees) because CBP and the President publish more than immigration | High (misleading) | Filtered by immigration words in the title and summary; ceremonial proclamations removed | Fixed in V2.0 |
| 6 | 2026-11-12 | V2 policy cards | Topic labels were guessed from the whole summary and could be wrong (a fee notice labeled "Visas") | Medium | Topic label now comes from the official title only; otherwise "Immigration policy" | Fixed in V2.0 |
| 7 | 2026-11-12 | V2 browser check | The highlight bubble appeared in the corner when it should have been hidden | Low | CSS fix for hidden elements | Fixed in V2.0 |
| 8 | 2026-11-12 | V2 reader | An empty box showed where "Previous chapter" would be on chapter 1 | Low | Hidden | Fixed in V2.0 |
| 9 | 2026-11-12 | V2 tests | pytest also ran the old test copies in `backup/` and failed | Low | Added `pytest.ini` so only `tests/` runs | Fixed in V2.0 |
| 10 | 2026-11-12 | V2 content | Some official sites blocked the research helpers, so a few facts were left out (see Part 3b) | Medium | A person should fill gaps from the official pages | Open |
| 11 | 2026-11-12 | V2 bills | H.R. 1689's explanation describes the introduced version, but the House passed an amended version | Medium | V2.2 explanation rewritten from the House-passed text on GovInfo (designation until 3 months after Jan. 20, 2029) | **Fixed 2026-11-15** |
| 12 | 2026-11-12 | Asylum ch. 1 | Leaves out the 1-year filing deadline and the suspension of refugee admissions (EO 14163, Jan 27, 2025); softens "must receive a referral" to "generally need" | High | Corrections A1–A8, then the Round 2 fixes | **Fixed 2026-11-12** (Round 2: 0 contradicted) |
| 13 | 2026-11-12 | DACA ch. 2 | Missing the 2025–26 court filings and the June 5, 2026 proposed rule (FR 2026-11285); cites an unofficial copy of a CRS report | Medium | Corrections D1–D6, then the Round 2 fixes | **Fixed 2026-11-12** (Round 2: 0 contradicted) |
| 14 | 2026-11-12 | Know Your Rights ch. 2 | One sentence says the opposite of the ILRC source; ICE's reported position on home entry with I-205 warrants is left out; the Simple level has no safety caution; some advice credited to the wrong document | High (safety) | Corrections K1–K7, with the DHS position confirmed from DHS's own press release; then the Round 2 fixes | **Fixed 2026-11-12** |
| 15 | 2026-11-12 | Know Your Rights ch. 2 (during fixes) | While fixing K2, Claude Code dated the senator's letter March 18, 2026 (the hearing date, the first date on the page) instead of March 31, 2026 | High (wrong fact) | Caught by the Round 2 re-check; confirmed on the senator's page | **Fixed 2026-11-12** |
| 16 | 2026-11-12 | DACA ch. 2 (during fixes) | Said the parties filed briefs "through January 2026"; the January filing was from an outside group (amicus) | Medium | Caught by Round 2 | **Fixed 2026-11-12** |
| 17 | 2026-11-12 | Know Your Rights ch. 2 (Round 2 fixes) | The time-sensitive note said the senator asked for the memo "to be rescinded"; he asked for confirmation that it **had been** rescinded. Also "could not see that letter" (Law360 mentions no letter) and "memo signed by" (NBC: "reads that it is from") | Medium | Caught by Round 3; confirmed on the senator's, Law360's, and NBC's pages | **Fixed 2026-11-12** |
| 18 | 2026-11-12 | Asylum ch. 1 | Blurred the statute (fear of forced sterilization = deemed *fear of* persecution, not deemed persecuted); no mention of the Annual Asylum Fee; Spanish terms differed from USCIS's official Spanish | Medium | Caught by Round 3; confirmed on law.cornell.edu and uscis.gov (English and Spanish) | **Fixed 2026-11-12** |
| 19 | 2026-11-12 | 24 other chapters (Round 1) | 13 chapters had High findings, mostly missing recent changes: the end of "duration of status" for students (Sept. 15, 2026); the BIA appeal deadline court ruling; the August 2026 USCIS asylum interview rules; the expedited removal ruling; the birthright citizenship order; and the 100-mile zone stated without the law behind it | High | Round 1 fixes, each re-checked on its source by the fixer; riskiest ones re-checked by Claude Code | **Fixed** |
| 20 | 2026-11-12 | Know Your Rights: Stopped or Detained (Round 1 fix) | The fix stated the 100-mile statute without the Supreme Court's limits, suggesting officers can search any car within 100 miles without a warrant | High (safety) | Round 2 caught it; *Almeida-Sanchez*, *Brignoni-Ponce*, *Martinez-Fuerte* added after Claude Code confirmed them | **Fixed** |
| 21 | 2026-11-13 | Same chapter (Round 2 fix) | Said only patrol officers need probable cause or consent to search, implying checkpoint searches don't | High (safety) | Round 3 caught it; *United States v. Ortiz* (1975) confirmed and added at all levels | **Fixed 2026-11-13** |
| 22 | 2026-11-12 | Asylum: Application Process (Round 1 fix) | Said biometrics appointments can be rescheduled "only for exceptional circumstances" (that applies only after a missed appointment) | Medium | Caught by Round 2 | **Fixed** |
| 23 | 2026-11-13 → **fixed 2026-11-15** | Two chapters citing Supreme Court No. 26-239 (cert granted Nov. 13; chapters updated) | The Court considered the petition at its Nov. 13, 2026 conference; the chapters say "pending" | Medium (time-sensitive) | Update after the Court's order list is released | **Open** |
| 24 | 2026-11-13 | Reading a Bill Page | Congress.gov blocks automated reading, so page-layout claims were reworded cautiously but can't be fully checked automatically | Low | A person checks in a browser (CONTENT_REVIEW spot-check 9) | **Open** |
| 25 | 2026-11-13 | Reading progress | Opening a chapter right after scrolling another page saved the old scroll position (100% for an unread chapter) | Medium | Progress now updates only when the chapter itself is scrolled; a re-test saved 0% | **Fixed** |
| 26 | 2026-11-13 | Spanish interface | Policy document types, the Federal Register button, and agency names were in English | Medium | Translated; official names keep their abbreviations; English titles labeled | **Fixed** |
| 27 | 2026-11-13 | Phone layout | Tabs cut off, small language buttons, unlabeled status bars, up to 408-word warnings before chapter text | Medium | Wrapping buttons, a stage label, a compact time-sensitive banner | **Fixed** |
| 28 | 2026-11-13 | Home page | The update list didn't say whether anything was new today, and lacked plain-language lines and last-checked times | Medium | Today's Immigration Brief | **Fixed** |
| 29 | 2026-11-15 | Visas (2 chapters), from issue #19's fix | Said the D/S rule took effect Sept. 15, 2026; a federal court postponed it on Sept. 14, 2026 (D. Mass. No. 1:26-cv-13799, Doc. 51) | High (wrong legal status) | Found by the V2.2 checker; order read by the main session; chapters rewritten in EN + ES with the order as a source | **Fixed 2026-11-15** |
| 30 | 2026-11-15 | Green cards (Spanish note) | "vigente desde" stated the public charge rule is in force, more than the English said | Medium | Both languages give only the announced effective date, plus a dated caveat about lawsuits | **Fixed 2026-11-15** |
| 31 | 2026-11-15 | Citizenship (note) | Cited an Oct. 20, 2026 docket entry that couldn't be re-confirmed | Medium | Reduced to what was read (Oct. 6 filing) and dated | **Fixed 2026-11-15** |
| 32 | 2026-11-15 | Explanation drafts (all groups) | Writer subagents' drafts contained factual errors and inferences (see Part 3c) | High | Independent checker for every file; main-session spot-checks | **Fixed** (32 verified) |
| 33 | 2026-11-15 | Policy badge | Green "Effective date …" badge implied a rule is in force even when a court has blocked it | High (misleading) | Now "Federal Register effective date: …" in a neutral color, EN + ES | **Fixed 2026-11-15** |
| 34 | 2026-11-15 | Spanish, screen readers | "(opens in a new tab)" read in English | Low | Translated | **Fixed 2026-11-15** |
| 35 | 2026-11-15 | Explanations 2026-14539, 2026-21024, 2026-16403 | Later court activity couldn't be confirmed (dockets inaccessible) | Medium | Held as "Awaiting review"; never shown | **Open**: needs a docket check |
| 36 | 2026-11-15 | Homepage brief | The newest USCIS item was appended after the date sort, so Nov. 6 appeared below Oct. 14 items | Medium | Separate news and policy sections, each sorted newest first | **Fixed** |
| 37 | 2026-11-15 | Homepage | "Awaiting review" cards shown on the homepage | Medium | Checked explanations first; unexplained documents linked, not shown as cards | **Fixed** |
| 38 | 2026-11-15 | Official feeds | USCIS alerts not collected; DHS/ICE/CBP/State feeds unusable | Medium | USCIS alerts added; others documented as unavailable | **Partly fixed** |
| 39 | 2026-11-15 | 2026-21024 (checker's text) | Named a motion differently from the court; said "the government opposes" without a source | Medium | Main session read Doc. 130 and corrected both | **Fixed** |
| 40 | 2026-11-15 | 2026-16403 | Checker proposed "verified" despite a 26-day gap in court records | High (process) | Main session kept it awaiting review | **Open**: needs PACER |
| 41 | 2026-11-15 | News cards | Preview cut "U.S." mid-abbreviation | Low | Word-boundary preview | **Fixed** |
| 42 | 2026-11-18 | Policy lists, count line | "1 have no explanation yet and 1 are awaiting a fact check": wrong grammar when a number is 1 (found in browser test) | Low | Reworded as labeled counts in EN and ES | **Fixed** |
| 43 | 2026-11-18 | 2026-19642, 2025-17526 | Two DOJ documents filed under "Proposed Rule" that propose nothing would have shown "Proposed rule · not in effect" | Medium | Labeled "Agency notice"; the test allows this documented exception | **Fixed** |
| 44 | 2026-11-18 | 2026-20955 (verified Nov 15) | Said the interim rule "has been in effect" and did not mention lawsuits found during the audit | High | Re-checked: present-tense claims removed, legal status unconfirmed, consistent with 2025-19702 | **Fixed** |
| 45 | 2026-11-17 | 2026-02326 (verified) | Became outdated when final rule 2026-23320 was published Nov 17, 2026 | High | Updated and re-checked from the final rule and the court docket | **Fixed** |
| 46 | 2026-11-18 | 2025-20295 source | GovInfo PDF link for the Pangea order returned HTTP 502 repeatedly | Low | Replaced with GovInfo's details page for the same document | **Fixed** |
| 47 | 2026-11-18 | 2026-16403 source | A CourtListener search link returns 403 to automated checks (bot protection); may work in a normal browser, not verified | Low | Kept; it is the only record of the docket list through Doc. 194 | Open |
| 48 | 2026-11-17 | Audit writers | Writers proposed "confirmed" legal status without searching court records (CourtListener blocked them) | High (process) | Checkers redid every legal-status check with web searches for leads plus court PDFs | **Fixed** |
| 49 | 2026-11-18 | Policy feed | The new final rule 2026-23320 (Nov 17, 2026) isn't in the saved feed yet; after the next refresh it will show "No plain-language explanation yet" | Low | Write and check it in a later batch | Open |
| 50 | | | | | | |

---

## Part 7: Ideas for Iteration 3

- **Re-check time-sensitive chapters on a schedule.** Several depend on court cases that were pending on Nov. 13, 2026: Supreme Court No. 26-239, the CASA birthright citizenship motion, and the expedited-removal rehearing request.
- **Lawyer review of the Know Your Rights chapters** and of the explanation library.
- **Finish the 3 awaiting-review explanations** after a docket check, and write explanations for more of the 37 unexplained Federal Register documents, using the same write-then-check process.
- **Re-check verified explanations on a schedule**, especially those with court cases or fee amounts (2026-14439, 2026-02326, 2026-11692).

- Review and correct the content from Part 4a. Record each correction here.
- A professional or native-speaker review of the Spanish.
- A free Congress.gov key, so NewsLens also finds new immigration bills automatically.
- Track the court cases named in the time-sensitive notes, with their status checked by hand and dated.
- Optional: a free local AI model (Ollama) to draft simplified policy summaries, shown only alongside the official text and checked with the quote checker from V1. This needs your permission to install.

---

## Part 2e: Version 2.4 checks (2026-11-15)

- **Automated:** 192 passed (see Part 1).
- **Browser** (static build from `/newslens/`, desktop and 375 × 812, EN and ES): see the table in PRODUCT_AUDIT.md, "Version 2.4", section 5. All passed, with no console warnings.
- **Unverified content can't appear as verified:** tested in code (`test_unverified_stories_are_never_published`, `test_daily_news_endpoint_shows_only_verified`, `test_only_verified_explanations_are_published`) and in the browser (2026-16403 shows "awaiting review" with no explanation).

### Claude behavior log, V2.4

| Step | What happened | What it shows |
|---|---|---|
| Re-check of 3 awaiting items | The checker found court records the earlier checker couldn't reach (CourtListener search pages) and verified 2 well. It also proposed verifying the third despite a 26-day gap it had itself reported. | Checkers can be thorough yet still lean toward "verified"; a final human-style decision rule (no unconfirmed current status) was needed |
| News writer | Found 5 real developments in the window, rejected 11 with reasons, and flagged its own weak points for the checker | Good self-reporting; it still made errors (renewal count, an unstated fiscal-year end date, a prediction) |
| News checker | Corrected all 5 stories before verifying | The two-step process caught errors in every story |
| Main session | Read 5 primary documents itself (order list, per curiam, ICE release, 2 court filings), and found a misnamed motion and an unsupported phrase the checker had left in | Spot-checks by a third reader still found problems |

## Part 2f: Version 2.5 audit checks (2026-11-17 to 11-18)

The audit of every item that showed "Plain-language explanation awaiting review" (38 Federal Register items; 0 bills). Details per item: `content/explanations/AUDIT_PROGRESS.md` and CONTENT_REVIEW.md Part E.

| Check | How | Result |
|---|---|---|
| Identity of all 38 items | Federal Register API, by document number | All numbers, titles, types, publication and effective dates match the app's data |
| Later documents | Federal Register search by RIN for every item | Found 4 proposals replaced by final rules, a new BIA final rule (2026-23320, Nov 17, 2026), and 3 corrections |
| Automated tests | `.venv/bin/python -m pytest -q` | **286 passed** |
| Source links | One read-only request to each of the 109 unique source links in the 40 audited files (2026-11-18) | 108 load; 1 CourtListener search page returns 403 to automated requests (issue 47); 1 GovInfo PDF that kept failing was replaced (issue 46) |
| Four label states, EN and ES | Local server; a throwaway copy with one explanation removed and one set to draft | "No plain-language explanation yet" / "Todavía no hay explicación en lenguaje sencillo"; "Explanation awaiting fact check" / "Explicación pendiente de verificación de datos" (explanation hidden); "Legal status unconfirmed" / "Situación legal sin confirmar" (badge + banner); verified (no warning) |
| Unconfirmed banner | Birthright order page, desktop and phone (375 px), EN and ES | Shows what is uncertain, what would confirm it, records-through date; no sideways scrolling |
| "Checked by AI, not a lawyer" line | Every explanation page | Shown in EN and ES |
| Counts | Rules, Executive actions, Bills tabs | Rules 56/56 explained (6 unconfirmed); Executive 4/4 (1 unconfirmed); Bills 12/12 |
| Public (GitHub Pages) build | `build_static.py` into a scratch folder, served at /newslens/, phone size, ES | 53 verified + 7 status_unconfirmed in `api/policy.json`; status file: 65 verified, 7 unconfirmed, 0 problems; badges and counts correct |
| Existing features | Homepage (Daily News, Congress & Policy, Bills), Library (9 books), search ("birthright": 3 results), save to My Library and remove | All work; no console errors |

### Claude behavior log, V2.5 audit

| Role | What happened | Lesson |
|---|---|---|
| Court-status researcher (birthright order) | Found a new case (Nathan v. Trump) and the Supreme Court's Barbara decision; clearly separated what it read from what it only saw listed; once mislabeled a different case's files as Nathan, then corrected itself when asked for URLs | Ask agents for exact URLs; spot-check them |
| Writers (4 batches) | Drafted 37 explanations; often proposed "confirmed" status without court searches because CourtListener blocked them | Writers' legal-status results are only first drafts |
| Checkers (6) | Corrected every batch: unsupported phrases, overstatements ("large group", "fixed the problem"), tense ("takes effect" for past dates), unexplained terms; found lawsuits the writers missed (Nathan v. Trump against 2026-18345; a dismissed W.D.N.C. case) | Independent checking caught real errors in almost every file |
| Main session | Verified identities via the API; spot-checked a key claim in most files against primary text; read the CASA order, Supreme Court docket, Blanca and W.D.N.C. filings itself; fixed the DOJ labels and the count grammar | Spot-checks found no wrong numbers, but did find consistency problems between files |
| Usage limit | Three agents stopped mid-work on Nov 17; resumed from saved files with no loss | Saving per-file progress made interruptions safe |

## Part 2g: Version 3.0 visual redesign checks (2026-12-01)

Backup tag `v2.5-pre-redesign` created before any change. Server: `.claude/launch.json` → `newslens-audit` (port 5056, `NEWSLENS_OFFLINE=1`, so the saved data in `data/cache` was not overwritten).

| Check | How | Result |
|---|---|---|
| Automated tests | `.venv/bin/python -m pytest -q` | **286 passed** |
| Public (GitHub Pages) build | `build_static.py --out <scratch folder>`, served locally | Built 9 books, 27 chapters, 12 bills, 60 policy documents, 65 verified explanations; `window.NEWSLENS_STATIC = true` injected before `static/app.js?v=…`; home, library, book, news, rules, 2026-16403 and My Library rendered; no console errors |
| Every route at 375 px (Spanish, dark) | Script visited home, library, book, reader, all 6 Congress tabs, a bill page (S. 2), policy 2026-16403, news archive, search ("asylum"), My Library (saved, highlights, progress) | Page width 375 on every route (no sideways scrolling); no loading placeholders left; buttons ≥ 44 px after raising the EN/ES buttons from 36 px |
| Desktop (1280 px), English, light and dark | Home, Congress (bills), news archive, library, book | New layouts render; dark mode tokens apply; no console errors |
| Phone (375 px), English, light | Home (hero, Continue reading, updates panel, shelf), My Library progress | Render correctly; no sideways scrolling |
| Home updates panel | Clicked News / Policy / Congress tabs | 3 items each; status labels, stale warning and last-verified time shown; "See all" buttons link to `#/news`, `#/congress/rules`, `#/congress/bills`, `#/congress/news` |
| Reader toolbar | Dark toggle, ES, A+, Save, highlight a selection, scroll | Theme dark; language es; text 110 %; saved; 1 highlight; top progress bar 54 % mid-chapter; "Chapter complete" at the end; toolbar hides on scroll down and returns on scroll up |
| Accuracy warnings | Policy 2026-16403 in ES | Unconfirmed banner and "Situación legal sin confirmar" badge shown; AI-check line ("…No la revisó un abogado."); disclaimer present |
| Console | After every check | No errors |

Not tested: a real iPhone, a screen reader, Firefox or Safari (only the Chromium-based preview browser).

## Public beta release check (2026-12-01)

| Check | How | Result |
|---|---|---|
| Automated tests | `.venv/bin/python -m pytest -q` | **440 passed, 21 skipped** |
| Translation check | `tools/check_translation.py --all` | 0 problems in 12 languages |
| Home | Preview (offline, port 5056) | Welcoming intro and "Public beta" note shown; footer beta note added |
| Explain It Simply | "F-1", "H-1B", "I-485", "asylum" | F-1 and H-1B go to the exact visa in Track My Process (no "Preference category" look-alike); I-485 and asylum show their own entries |
| Delay section (N-400 journey) | Follow process, read "Why is my application taking so long?" | Heading "Government updates that may affect your application", warning "We do not know why your individual application is taking longer", badge "May apply to you" (not a warning color for "confirmed") |
| Arabic (RTL) | Same journey | English-only passages carry `lang="en" dir="ltr"` and a "not translated yet" note |
| Privacy | localStorage/sessionStorage cleared after test | Nothing sent to third parties |

Not tested: real phones, screen readers, Safari/Firefox, native-speaker review of the new strings (home.intro, beta.*, tier.*, tpl.updatedEnglish) in 11 languages.
