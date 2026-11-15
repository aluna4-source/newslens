# NewsLens Product Audit (Version 2.1, with the Version 2.2 explanation library)

**Date:** November 13, 2026
**Method:** Claude Code inspected the code, then used the app in a real browser (the desktop app's preview browser) at desktop size and at phone size (375 × 812), in English and Spanish, in light and dark mode, online and with downloads switched off. Each claim below says how it was checked.

The audit did not assume a feature works because its code exists or a test passes. Where something couldn't be tested, this document says so.

---

## Summary

| # | Feature | Status before this audit | Status now |
|---|---|---|---|
| 1 | Home page and daily brief | **Partially implemented** | Fully implemented and browser-tested |
| 2 | Immigration reading library | Fully implemented | Fully implemented and browser-tested |
| 3 | Chapter reading and navigation | **Partially implemented** (no overview; long warnings before the text) | Fully implemented and browser-tested |
| 4 | English / Spanish switching | **Partially implemented** (untranslated labels on policy pages) | Fully implemented and browser-tested; official English-only documents are labeled |
| 5 | Simple / Standard / Detailed levels | Fully implemented | Fully implemented and browser-tested |
| 6 | Congress and legislation tracker | **Partially implemented** (phone layout problems, no stale-data warning) | Fully implemented and browser-tested; live data confirmed |
| 7 | Policy and news updates | **Partially implemented** (one mixed list, no plain-language summary, no news source) | Implemented and browser-tested, with documented limits |
| 8 | Bookmarks and highlights | Fully implemented | Fully implemented and browser-tested (highlighting with a real phone touchscreen not tested) |
| 9 | Reading progress and Continue Reading | **Implemented but malfunctioning** | Fixed and browser-tested |
| 10 | Search | Implemented, with a ranking problem | Fixed and browser-tested |
| 11 | Phone layout | **Partially implemented** | Fixed and browser-tested at 375 px |
| 12 | Overall look | Implemented, a few inconsistencies | Polished and browser-tested |
| 13 | Accessibility | Partially (one color below the contrast minimum, small buttons) | Fixed; not tested with a screen reader |
| 14 | Legal accuracy and sources | Three review rounds done; 10 spot-checks open | Re-checked; 6 of 10 spot-checks done, 4 need a person |

---

## 1. Home page and daily brief

**Before:**
- The "Latest official updates" cards showed only the official abstract, with no plain-language summary and no "last checked" date.
- The page didn't say whether anything was actually new today.
- Bills and policy documents were mixed in one grid, with no separate Congress section.

**Changes:**
- **Today's Immigration Brief.**
  - Every item has a headline, a plain-language explanation ("In simple terms"), the issuing source, the publication date, the time it was last checked against the official source, and a link to read more.
  - The section says plainly whether anything was published today. In testing on November 13, 2026 it said: "No new official updates were published today (November 13, 2026). These are the most recent ones, with their real dates." Older items are never shown as today's news.
  - Official rule and policy documents come first, with at most one agency press release, so the brief isn't dominated by an agency's own messaging.
- **Congress updates.** A separate section shows the three most recent official actions on followed bills, with the last-verified time. If the data is missing, it says so.
- **Featured reading:** renamed from "Today's Reading" so it isn't confused with news.
- **Continue reading and Explore topics:** unchanged.

**Evidence:**
- Browser: 6 brief cards and 3 Congress cards loaded. Status shown: S. 2 "Signed into law", H.R. 1689 "Passed House", H.R. 7640 "In committee".
- Offline test, with downloads switched off and no saved data: "Not available right now. NewsLens hasn't downloaded this yet…" and "Congress data isn't available right now." Nothing was invented.

## 2. Immigration library

- **Status:** working. 9 books, 27 chapters, 240 source links, 22 chapters marked time-sensitive.
- **Evidence:** Library page, book pages and chapter list loaded in the browser. Every chapter loads without content errors (automated content check: 0 problems).

## 3. Chapter reading and navigation

**Problems found:**
- No short **overview** at the top of each chapter, which you specifically asked for.
- **Long time-sensitive notes before the reading text.** 22 chapters have notes, up to **408 words** (citizenship) and 296 words (asylum policy). On a phone, readers saw a wall of warnings before any reading.

**Changes:**
- Each chapter now opens with its one-sentence summary as an overview.
- The time-sensitive note is now a short, clearly colored banner ("Laws, rules, and court orders on this topic can change. **Read the latest details**") that opens to the full dated note. It stays above the text, so it isn't hidden.

**Evidence (browser):**
- Present on each chapter: overview, definitions, labeled invented example, "Why this matters", sources, "Last checked" date, and previous/next buttons.
- The banner opens and closes, in light and dark mode.

## 4. English / Spanish

**Problems found** (by an automated scan of the Spanish pages for leftover English interface text):
- Policy pages showed **"Rule", "Notice", "Proposed Rule", "Presidential Document"** and a **"Federal Register"** button in English.
- Agency names appeared only in English.
- Official English document titles weren't marked as English (this matters for screen readers).

**Changes:**
- Document types and buttons are translated.
- Five agencies now show a Spanish name with the official abbreviation, for example "Servicio de Ciudadanía e Inmigración (USCIS)".
- Official English titles, summaries and source names carry `lang="en"` and an "available in English only" note. Nothing official is machine-translated.

**Evidence:** After the fix, the scan found **no** leftover English interface text on the home, Congress, policy, policy detail, laws, chapter, My Library or search pages. The only English left is official names and titles, marked as English.

## 5. Reading levels

- **Status:** working. Switching changes the text, not just its size.
- **Evidence:** "What Is DACA?" changed from "DACA stands for Deferred Action…" (Simple) to "Deferred Action for Childhood Arrivals (DACA) was announced…" (Standard). The choice survived a page reload.

## 6. Congress and legislation tracker

**Data source:**
- Live **GovInfo** bill records, free with no key. Last successful download: 2026-11-13 16:16 UTC.
- **Congress.gov API**, checked against its official documentation:
  - It needs a **free** key from api.data.gov (sign-up at https://api.congress.gov/sign-up/).
  - Rate limit: "set to 5,000 requests per hour".
  - The shared DEMO_KEY allows only **10**, which is why NewsLens doesn't rely on it.
  - NewsLens works without a key. With one, it also finds other recently active immigration bills.

**Problems found:**
- On phones the status bar's step names were hidden, leaving six unlabeled bars.
- The tab row was cut off ("Co…").
- There was no warning when data was old.

**Changes:**
- A line under every status bar names the stage, for example "Stage 3 of 6: Passed House".
- Categories are now wrapping buttons that are always fully visible.
- A visible warning appears if data is more than 24 hours old.
- A new **Enacted laws** category lists only bills with a Public Law number.

**Evidence:**
- Filter "Passed House" shows exactly 4 bills (H.R. 1689, 3486, 993, 30), each "Stage 3 of 6: Passed House". None is shown as law.
- Enacted laws shows S. 2 and S. 5, each "Stage 6 of 6: Signed into law".
- Automated tests check that passing one chamber is never shown as law.

## 7. Policy and news updates

**Before:**
- One mixed list.
- No plain-language summary.
- No general news source.
- An 8-question panel that didn't match your 6 questions.

**Changes:**
- Six separate categories: Bills, Enacted laws, Executive actions, Agency rules & notices, Court rulings, Agency news.
- Every policy card has an **"In simple terms"** explanation. It's built only from the document's own type and dates, for example: "…has proposed a change to its rules. It is only a proposal: it is not in effect…".
- The "What does this mean?" panel now answers your six questions, in order.
- **Agency news** comes from USCIS's official, free **News Releases RSS feed** (30 items). These are labeled as the agency's own announcements, not independent news, and shown word for word.
- Downloads are saved and refreshed at most every 12 hours, and each page shows when the data was last verified.

**Evidence:**
- Browser: Executive actions showed 4 documents and Agency rules & notices 47, filterable by Final rule, Notice or Proposed rule. Agency news showed 30 items, and Court rulings showed 3 official links.
- The six questions appear in order.

**Honest limits:**
- **Court rulings aren't tracked automatically.** No free official feed covers them reliably, so the tab links to official court sources.
- **"Who could be affected?"** says NewsLens can't determine this automatically and points to the official document.
- The plain-language explanation describes the *kind* of document and its dates. It doesn't summarize its substance; that would need AI or a person.

## 8. Bookmarks and highlights

- **Status:** working; data saved in the browser (localStorage).
- **Evidence (browser):**
  - Saved a chapter, chose Standard, and highlighted text.
  - After a **reload**, the bookmark button still showed "Saved", Standard was still selected, and the highlight was still on the page.
  - Removing the bookmark in My Library cut the saved count from 1 to 0.
  - My Library explains that saved data stays in this browser on this device and isn't synced.
- **Not tested:** fully closing and reopening the browser application (localStorage normally survives this), and highlighting with a real phone touchscreen.

## 9. Reading progress and Continue Reading

**Bugs found:**
- **Wrong progress (reproduced).** Opening a chapter right after scrolling far down another page saved progress from the *previous* page's scroll position. "Asylum Interviews and Immigration Court" was recorded as **100%** without being read.
- **Completion depended on one browser feature** (an end-of-page observer). In some browsers, such as the background test browser, chapters were never marked complete.

**Changes:**
- Progress now changes only when you scroll the chapter itself.
- Reaching the end of the text by scrolling also marks the chapter complete.

**Evidence (browser):**
- After scrolling 6,904 px down a long page and opening a chapter, saved progress was **0%** (before the fix: 100%).
- Scrolling to the end marked the chapter complete and showed "Chapter complete ✓".
- Continue Reading listed the 3 opened chapters, newest first.

## 10. Search

**Problem found:** filler words lowered good matches. For "What happens in immigration court?", "What Is Immigration Court?" ranked third, behind a Know Your Rights chapter.

**Changes:**
- Common question words (happens, work, become, doing, pasa, funciona…) are ignored.
- Agency news is now searchable.
- Official English titles are marked as English.

**Evidence:** the top results for each suggested question:

| Query | Top results |
|---|---|
| "How does asylum work?" | What Is Asylum? / Who May Qualify / Application Process |
| "How do I become a citizen?" | Ways to Become a Citizen / Who Can Apply / Naturalization Process |
| "What happens in immigration court?" | Asylum Interviews and Immigration Court / What Is Immigration Court? / Notices to Appear |
| "What is Congress doing about immigration?" | Reading a Bill Page / How a Bill Becomes Law, plus bills S. 2 and H.R. 7640 |
| "¿Qué es DACA?" | ¿Qué es DACA? / DACA hoy |

## 11. Phone layout

**Problems found:**
- The Congress tabs were cut off.
- The EN/ES buttons were under 32 px tall.
- The long time-sensitive notes (section 3).
- The unlabeled status bars (section 6).
- My Library's tabs could also be cut off.

**Changes:** all fixed (sections 3, 6 and 4). The language buttons are now at least 34 px tall, and every tab row wraps.

**Evidence:** at 375 px wide there was **no sideways scrolling** on the home, library, chapter, Congress, bill and My Library pages. The bottom navigation bar worked.

## 12. Overall look

- **Status:** consistent navy, ivory, cream and gold palette, serif headings and rounded cards.
- **Changes:** all tab rows now use one consistent "pill" style, and the "In simple terms" and status lines share one design.
- **Evidence:** desktop and phone screenshots, light and dark.

## 13. Accessibility

**Contrast**, computed for every text and background pair:
- All pass WCAG AA in light and dark mode, except one before this audit: the small gold labels ("CHAPTER 1") at **4.45:1**.
- Darkened to `#7F6233`, they now measure **5.22:1** on ivory, 5.59:1 on cards and 4.62:1 on cream.

**Also fixed:**
- Bigger language buttons.
- `lang="en"` on official English text.
- Collapsible sections use native `<details>`, so they work with the keyboard.

**Not tested:** a real screen reader (VoiceOver), and keyboard-only use in a visible browser.

## 14. Legal accuracy and sources

- **Preserved:** every correction documented in CONTENT_REVIEW.md and TESTING_NOTES.md.
- **Supreme Court No. 26-239, re-checked on its docket on November 13, 2026:**
  - "DISTRIBUTED for Conference of 11/6/2026", then "DISTRIBUTED for Conference of 11/13/2026".
  - **No order or decision is recorded.** NewsLens does not assume one.
  - Both chapters that mention it now say this, dated.
- **Checkpoint searches:** the Know Your Rights text still says that officers at fixed checkpoints may briefly stop cars, but **still need probable cause or consent to search** (*United States v. Ortiz*, 1975). Re-verified today on the opinion text.
- **Re-added, with an official source:** a point the Round 2 fixer had dropped. In its summary of S. 2, the Congressional Research Service says reconciliation bills are considered "using expedited legislative procedures that prevent a filibuster and restrict amendments in the Senate."
- **Spot-checks:** 6 of 10 completed today by fetching the official pages: numbers 1, 2, 3, 5, 7 and 8, all confirmed. 4 still need a person; see CONTENT_REVIEW.md.
- **The Know Your Rights chapters have not been reviewed by a qualified legal professional.** NewsLens does not claim they have.

---

## What is live, what is curated, what is simulated

| Type | What | How current |
|---|---|---|
| **Retrieved live from official sources** | Bill status, actions, sponsors and official summaries (GovInfo); rules, notices and presidential documents (Federal Register API); USCIS press releases (USCIS RSS); optionally, discovery of other bills (Congress.gov API with your free key) | Downloaded automatically, at most every 12 hours, or with "Check for updates". Each page shows when it was last verified, and warns after 24 hours. |
| **Curated by hand (from official sources)** | The 27 library chapters (fact-checked November 12–13, 2026, with corrections on November 15); the explanation library (35 files, 32 verified on November 13–15, 2026); the topic list; the court-decision links | Only as current as their "last checked" dates. They must be re-checked by a person. |
| **Built from official data by fixed rules** | "In simple terms" lines for policy documents; "Is this already a law?" and "What happens next?" for bills; Today's Reading (rotates by date) | Always follow the live data they're built from |
| **Simulated or demo** | **None in the app.** The automated tests use small invented samples labeled "TEST ONLY". The old article summarizer is kept only in `backup/`. | — |

## Remaining limitations

1. Court rulings aren't tracked automatically; the app links to the official court sources.
2. Substantive explanations exist for all 12 followed bills and 23 of the 60 Federal Register documents (see V2.2 below). The other 37 documents, and 3 explained items whose court status couldn't be confirmed, are labeled **Awaiting review**.
3. Bills found automatically with a Congress.gov key have no hand-checked explanation.
4. A free Congress.gov key is needed to find other bills automatically.
5. Official documents are in English only, and are labeled that way in Spanish.
6. Content needs regular human re-checks. In particular, Supreme Court No. 26-239 is pending, and the Know Your Rights chapters still need a legal professional's review.
7. Not tested: a real screen reader, a real phone touchscreen, or closing and reopening the browser application.
8. Saved items live in one browser on one device.

## Automated tests

`.venv/bin/python -m pytest -q` → **82 passed** (77 before this audit). The 5 new tests cover:
- the USCIS feed reader (dates, sorting, skipping items without a secure link);
- the 24-hour stale-data warning;
- the news endpoint with and without saved data;
- the refresh endpoint accepting news, checked without any real download.

---

# Version 2.2: the explanation library (November 13–15, 2026)

**Goal.** "In simple terms" used to explain only the *type* of document and its dates. For every followed bill and policy update, users should now see: what happened, what it means in simple terms, the rule before (only when verifiable), what would change, who could be affected, whether it is already law, why it matters, and the official sources with the date they were checked, in English and Spanish. Nothing unchecked may be shown as an explanation.

## How it works

| Part | What it does |
|---|---|
| `content/explanations/bills/*.json`, `content/explanations/policy/*.json` | One file per bill (e.g. `119-hr-1689.json`) or Federal Register document (e.g. `2026-14439.json`). Reusable and updatable: edit the file, re-check it, and update `review.checked_on`. |
| `content/explanations/EXPLANATION_GUIDE.md` | The written rules every writer and checker followed: primary source first, every sentence sourced, `before` only when verifiable, no unsupported "who is affected" groups, exact legal status, neutral wording, no advice, USCIS official Spanish terms. |
| `explanations.py` | Validates each file (bilingual fields, 1–6 changes with the same count in both languages, https sources with "supports" and "accessed", at least one .gov source, a named checker and date for verified files). `public_view()` sends a file to the website **only if `review.status` is `verified`**; anything else becomes `awaiting_review` with no text. |
| `app.py` | `/api/bills` and `/api/policy` attach the public view; `/api/explanations/status` lists verified and not-verified ids and any file problems. |
| `static/app.js`, `static/style.css` | Bill and policy cards show a plain-language headline and a lead sentence, or an **Awaiting review** chip. Explainer pages show the 8 numbered sections (plus "Why it was introduced" for bills), a legal-kind chip (bill / enacted law / proposed rule / final rule / interim final rule / presidential action / notice), a time-sensitive banner, the official title, the live status block for bills, and previous/next navigation. |

## Review process (iterative)

1. **Write:** a writer subagent drafted each file from the primary official document (bill text and GovInfo status record; the Federal Register full text; court filings where relevant). Every file starts as `draft`.
2. **Check:** a *different* subagent re-read the primary sources and checked every sentence in both languages. It corrected or deleted unsupported claims, and marked a file `verified` only if every material point was confirmed; otherwise `awaiting_review`, with a note.
3. **Spot-check by the main session:** the main Claude session re-checked the checkers' most important corrections itself against official records (below) before accepting them.
4. **Propagate:** where a checker found that a library chapter was wrong or out of date, the chapter was corrected too.

The work was interrupted several times by usage limits; checkers were resumed from saved progress rather than restarted.

## Results (as of November 15, 2026)

| Group | Files | Verified | Awaiting review |
|---|---|---|---|
| Bills | 12 | 12 | 0 |
| Fees and H-1B | 6 | 6 | 0 |
| Work permits and students | 6 | 6 | 0 |
| Asylum, work permits, public charge, registration, refugees | 6 | 5 | 2026-14539 (public charge) |
| Immigration courts and citizenship | 5 | 3 | 2026-21024 (civil penalties), 2026-16403 (birthright citizenship order) |
| **Total** | **35** | **32** | **3** |

The 3 awaiting-review items have complete drafts, but their current court status couldn't be confirmed from court records (dockets were not accessible), so they aren't shown. The other 37 Federal Register documents in the feed have no explanation and are labeled awaiting review.

## Errors the checkers caught (examples)

| Item | Draft said | Corrected to (source) |
|---|---|---|
| H.R. 1689 (Haiti TPS) | TPS for 18 months | Designation "until the date that is 3 months after January 20, 2029" (House-passed text, GovInfo) |
| S. 5 (Laken Riley Act) | ICE must detain; "violent crimes" | DHS must detain; the specific listed offenses (Public Law 119-1) |
| 2026-02326 (BIA appeals rule) | Summary dismissal in effect; only the 10-day deadline vacated | The court vacated summary dismissal, the 10-day deadline, and issue waiver on March 8, 2026; the briefing changes remain (court order, D.D.C. No. 26-696, Doc. 33) |
| 2026-14439 (student/exchange D/S rule) | In effect since Sept. 15, 2026 | Effective date postponed by court order on Sept. 14, 2026 (D. Mass. No. 1:26-cv-13799, Doc. 51) |
| 2026-21024 (civil penalties) | No court action mentioned | A Sept. 30, 2026 court stay of the 2025 interim rule was found, so the file was held back (awaiting review) |
| 2026-13057 (registration) | 30 days in jail for willful failure to register | Up to 6 months (rule text) |
| 2026-11285 (discretionary work permits) | Criminal-history rule applies to all (c) categories | DHS exempts (c)(8), (c)(19), (c)(20), (c)(22), (c)(24) (rule text) |
| 2026-12542 (fee proposal) | "lower-income" applicants | Households at or below 400% of the Federal Poverty Guidelines (rule text) |

## What the main session verified itself

- **H.R. 1689:** the House-passed text on GovInfo (BILLS-119hr1689eh) reads "until the date that is 3 months after January 20, 2029."
- **Vote counts and law status for all 6 bills checked this round:** every tally in the explanations (e.g. S. 5: 64-35 and 263-156) appears in the official action record, and only S. 5 (P.L. 119-1) and S. 2 (P.L. 119-98) are called law.
- **2026-19554 and 2026-12542:** checked against the Federal Register full text (the September 21, 2027 expiry; the 400% FPG test).
- **2026-14439 court order:** read the order itself (Doc. 51, Judge Saylor, Sept. 14, 2026): effective date "POSTPONED pending further order of this court or resolution of this proceeding on the merits," and DHS/ICE enjoined from implementing the rule.
- **2026-02326 court order:** read the order itself (Doc. 33, Judge Moss, March 8, 2026), which vacates the three provisions listed above.
- **Public charge:** a web search showed that the reported "Boston injunction" was the student-visa case above; for public charge only a states' lawsuit in New York was reported. No court order on public charge was confirmed, so 2026-14539 stays awaiting review.

## Library chapters corrected as a result

- **Visas → "Visas, status, and admission" and "Common visa categories"** (EN and ES): no longer say the D/S rule took effect Sept. 15, 2026. They now say it was postponed by a federal court on Sept. 14, 2026, and cite the order. `last_verified` updated to 2026-11-15.
- **Green cards:** the Spanish said the public charge rule was "vigente" (in force); both languages now give only the announced effective date and say lawsuits have been reported and its status hasn't been confirmed from court records.
- **Citizenship:** removed an "October 20, 2026 docket entry" claim that couldn't be re-confirmed; the text now says the docket couldn't be checked on November 15.

## Interface fixes found in browser testing

- The policy badge said "Effective date September 15, 2026" in green, which suggested the rule is in force. It now says "Federal Register effective date: …" ("Fecha de vigencia según el Registro Federal") in a neutral color.
- The screen-reader text "(opens in a new tab)" was English-only; it is now translated.

## Browser tests (preview browser, November 15, 2026)

| Test | Result |
|---|---|
| `#/policy/2026-14439`, English, desktop: 8 numbered sections, headline "…is on hold by court order", legal-kind chip, time-sensitive banner | Pass |
| Same page in Spanish: all 8 section titles and the headline in Spanish | Pass |
| `#/policy/2026-14539` (awaiting review), Spanish: "Explicación en lenguaje sencillo pendiente de revisión", no explanation sections (0), official data only | Pass |
| `#/bill/119-hr-1689`, Spanish, phone size 375 × 812: 8 sections, no sideways scrolling, bottom navigation visible | Pass |
| Bills list: "12 de 12 documentos tienen una explicación revisada"; Rules list: "17 de 56…" with awaiting-review chips on the rest | Pass |
| Visas chapter after correction loads in Spanish at phone size | Pass |
| Console errors | None |
| `/api/explanations/status` on the restarted server (port 5050): 32 verified, 3 not verified, no problems | Pass |

**Not tested:** a real phone, a screen reader.

## Automated tests

`.venv/bin/python -m pytest -q` → **163 passed** (the original 82, plus 81 in `tests/test_explanations.py`):
- unit tests of the checker (missing Spanish, no .gov source, mismatched change lists, verified without a checker, bills without "why introduced", title restatement);
- every real explanation file is valid;
- every file is substantive (at least 20 words, differs from the headline and from "simple terms", cites its primary document);
- each bill's legal kind matches the official record (enacted law **only** with a Public Law number), and each policy file's legal kind matches the Federal Register document type;
- the website endpoints send only verified explanations.

## Still needs attention

1. **Three awaiting-review items:** someone with docket access (PACER or a CourtListener account) should check later orders in: the public charge litigation; *Maria L. v. Mullin*, D. Mass. No. 25-13471 (does the stay reach the October 2026 final rule?); and *CASA v. Trump*, D. Md. (rulings after the government's October 6, 2026 reply).
2. **Court sources:** several court filings were read from CourtListener's RECAP copies or the litigants' sites, because the court dockets weren't accessible. The two orders the main session read are complete court filings with the court's header, but a docket check would confirm no later order changed them.
3. **No lawyer has reviewed the explanations.** They are educational summaries, checked against official sources by AI reviewers.
4. **Spanish** was written and checked by AI, not by a professional translator.
5. Explanations are as of their "checked on" date. Time-sensitive items (court cases, fee amounts) need re-checking.
