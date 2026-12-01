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
6. Content needs regular human re-checks. (Supreme Court No. 26-239 was granted review on November 13, 2026; both chapters were updated on November 15.) The Know Your Rights chapters still need a legal professional's review.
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

---

# Version 2.4: Daily Immigration News, a current homepage, and the last review items (November 15, 2026)

**Backup first:** the published version was tagged `v2.3-published` (commit 55a4122) and archived to `backup/v2.3-published-55a4122.tar.gz` before any edit.

## 1. Explanations that were awaiting review

| Item | Before | Now | Evidence |
|---|---|---|---|
| 2026-14539 public charge rule | Awaiting review (court status unknown; a news report of a "Boston injunction" had been linked to it by mistake) | **Verified** | Three lawsuits in S.D.N.Y. (Judge Abrams); the parties' Oct. 2, 2026 joint letter says "There are no outstanding motions" (read by the main session); summary judgment briefing set for Dec. 2026–Mar. 2027; docket entries through Nov. 13, 2026 show no order blocking the rule. The "Boston injunction" was the separate student D/S case. |
| 2026-21024 civil penalties final rule | Awaiting review (did the Sept. 30 stay reach the final rule?) | **Verified** | The stay order names only the 2025 interim rule and its fines; DHS ratified earlier fines on Oct. 26, 2026; the plaintiffs' Nov. 6 motion for a temporary restraining order is being briefed (government response due Nov. 16, reply Nov. 23, per the Nov. 10 order, read by the main session). The text says no ruling yet, through Doc. 130. Main-session fix: the motion is now named as the court names it, and an unsupported "the government opposes" was replaced with the deadline. |
| 2026-16403 birthright citizenship order | Awaiting review | **Still awaiting review** | The checker marked it verified, but the court records it could read stop at Oct. 20, 2026 (Doc. 194). A ruling between Oct. 20 and Nov. 15 can't be ruled out without the PACER docket, so the main session kept it unpublished. |

**Result:** 34 of 35 explanations verified.

## 2. Why older items appeared on the homepage, and the fix

**Diagnosis (checked against the Federal Register API on Nov. 15, 2026):**
1. **A real ordering bug:** the homepage brief sorted official documents by date and then **appended** the newest USCIS release after the sort, so a Nov. 6 item always appeared below Oct. 14 items.
2. **The sources really had nothing newer:** the Federal Register has **0** rules or proposed rules changing Title 8 (immigration regulations) since Oct. 14, 2026; USCIS and EOIR published only paperwork notices (filtered out on purpose). The newest USCIS news release was Nov. 6 and the newest USCIS alert Oct. 26. NewsLens wasn't hiding newer items; it only watched a few official feeds, and official immigration rulemaking was quiet.
3. **Missing coverage:** USCIS alerts were not collected, and recent developments from courts and other agencies (for example HUD's Nov. 12 rule on immigration-status checks, or the Supreme Court's Nov. 13 order) never appear in those feeds.

**Fixes:**
- The homepage now has two separate sections: **Daily Immigration News** (verified news summaries, then the newest USCIS announcements labeled as the agency's own words) and **Congress & Policy Updates** (Federal Register rules and executive actions only, with legal status).
- Congress & Policy Updates sorts by **publication date**, newest first, shows checked explanations first, and shows the effective date separately ("Federal Register effective date"). It states the date of the newest document ("The newest immigration document in the Federal Register is from October 14, 2026") and links to unexplained documents instead of showing "awaiting review" cards on the homepage.
- The **USCIS Alerts** feed is now collected, merged with news releases, de-duplicated, and sorted newest first.
- No publication date is ever changed.

Other feeds were tested and not used: the DOJ news feed contained FOIA report reminders; the DHS, ICE, CBP, and State Department feed addresses returned error pages or blocked access.

## 3. Daily Immigration News

- **Format and rules:** `content/news/NEWS_GUIDE.md`. Each story covers what happened, why it matters, who may be affected, background, what kind of development it is (`proposal`, `regulation`, `enacted_law`, `congressional_action`, `court_ruling`, `executive_action`, `agency_announcement`, `other`), its legal status, sources labeled official/court/reporting with dates, EN + ES, and a visible "Verified summary" badge with the check date.
- **Validator (`news.py`):** 7-day freshness window; source date never after the edition date; official or court primary source; reporting can't be a .gov page; the primary source must be listed; no duplicate `dedupe_key` anywhere in the archive; at most 5 verified per day; checker ≠ writer; EN/ES numbers must match (allowing "billion" → "mil millones"); Spanish can't be a copy of English. Only verified stories reach the website.
- **First edition (Nov. 15, 2026): 5 of 5 published**, each drafted by a writer subagent and corrected and verified by an independent checker:
  1. Supreme Court grants review in No. 26-239 (asylum proclamation), limited to Questions 1 and 2 (court ruling; Nov. 13).
  2. Supreme Court stays the Big Bend border-barrier injunction, No. 26A560 (court ruling; Nov. 9).
  3. HUD final rule on citizenship/immigration-status verification (regulation; Nov. 12; effective Dec. 14).
  4. CDC continues the 30-day Ebola-related entry suspension (other: public health order; published Nov. 13).
  5. ICE's fiscal year 2026 arrest and deportation figures, attributed to ICE (agency announcement; Nov. 12).
  16 candidates were considered; 11 were rejected (outside the window, not immigration-related, routine, or naming private individuals), listed with reasons in `edition.json`.
- **Main-session spot-checks:** the Nov. 13 order list text; the Big Bend per curiam (dates, "exceedingly likely", the §102(c)(2)(A) limit, Justice Jackson would deny); the ICE release figures and date; the HUD and CDC publication and effective dates from the Federal Register API.
- **Archive:** `#/news` lists every edition, newest first; `#/news/<date>` shows one day; each story has its own page.

**Is fully automatic AI writing of five articles a day possible for free? No, not reliably.** GitHub Actions doesn't include an AI model; automatic writing would need an AI provider (normally a paid API, or a limited free tier whose terms may not allow it), and it would remove the independent check that found errors in every batch of drafts. What **is** automatic and free: collecting official updates daily, ordering, validation, and publishing. The writing and checking run on demand with the `/newslens-daily-news` Claude Code skill.

## 4. Library chapters updated

- **Asylum: "Who May Qualify"** and **Deportation & Removal: "What Is Removal"** (EN + ES): No. 26-239 was granted review on Nov. 13, 2026 (limited to Questions 1 and 2); "no decision" replaced; the Court's order list added as a source. Read by the main session.
- **Green cards: "Adjustment vs. consular processing"** (EN + ES): the public charge caveat now states the verified litigation status (three lawsuits in S.D.N.Y.; no order blocking the rule in records through Nov. 13, 2026), with the court filing as a source.

## 5. Tests and browser checks

`.venv/bin/python -m pytest -q` → **192 passed** (168 before). New `tests/test_news.py` (24 tests): freshness window, sorting (editions and stories newest first; USCIS feed newest first with alerts merged), duplicate detection across days, the five-per-day limit, fewer-than-five with a note, official/court primary source, reporting labels, EN/ES number consistency (also run over all 35 explanations), checker ≠ writer, and that drafts/awaiting stories never reach `/api/daily-news`.

Browser (preview browser; static build served from `/newslens/` like GitHub Pages): homepage sections and order; 5 verified news cards with badges and dates; no "awaiting review" cards on the homepage; a story page with 6 sections and the disclaimer; the archive; Congress & Policy cards with publication and effective dates; a chapter with the updated 26-239 text; Save → My Library; chapter completion; search; bills (12 of 12 explained); public charge explainer (8 sections); birthright order still awaiting review; Spanish at 375 × 812 with no sideways scrolling; no console warnings. One bug found and fixed: news card previews cut "U.S." mid-abbreviation.

## 6. Still needs attention

1. **2026-16403** (birthright citizenship order): needs a PACER check of D. Md. 8:25-cv-00201 after ECF 194.
2. **Daily editions need a person to run `/newslens-daily-news`** each day (or whenever wanted). No edition appears on days it isn't run; the homepage then says "No new edition has been published yet today" and shows the latest edition with its date.
3. The CDC story's source has an internal inconsistency (signed Nov. 9 vs. issued Nov. 10; EDT vs. EST); the story avoids the conflicting details.
4. No lawyer or professional translator has reviewed the explanations or news summaries.

---

## Version 3.0: visual redesign (December 1, 2026)

**Goal:** a polished, App-Store-quality look (in the spirit of Apple Books / YouVersion) with its own identity, without changing any content, data, legal text, or warning. Backup before changing anything: git tag `v2.5-pre-redesign`. Only `static/style.css` and `static/app.js` (layout and labels for the new pieces) changed; no JSON content, explanations, sources or legal wording changed.

| Area | What changed |
|---|---|
| Design system | Ivory / navy / gold tokens, stronger contrast and hierarchy, serif display type, softer shadows, page-change fade and gentle rise animations (turned off when the device asks for reduced motion). Dark mode redefines the tokens. |
| Home | Featured reading has an original SVG illustration for its book's topic and the book's color; Continue reading is directly below it, with a personal progress ring ("1 of 27 chapters read · books started: 1"). Updates are one compact panel with four tabs (News, Policy, Congress, USCIS), **3 most recent items each**, plus a "See all" button. Long explanatory paragraphs moved into a "How these updates are checked" fold-out (text unchanged). The 9 book covers form a scrollable shelf. |
| Daily Immigration News | Newspaper masthead (double rule, italic kicker), edition headers with a rule, the first story of each edition is a full-width lead. |
| Congress & Policy | Each kind of update has its own color, icon and border style (proposed legislation dashed blue; enacted law solid green with a seal; agency regulation navy with a document icon; proposed rule dashed amber; court decision burgundy double border; executive action purple; agency notice dotted slate). A legend explains them. Freshness lines are compact pills; stale warnings keep their warning color and icon. |
| Library | 9 distinct covers (colors coordinated with the palette, original line art: shelter, graduation cap, passport, green card, flag, doorway, courthouse, Capitol, scales). Chapter lists are one organized list with numbered circles, a gold ring for started chapters, a check for finished ones and a per-chapter progress bar. |
| Reader | 1.24 rem serif text, 1.8 line height, about 66 characters per line; drop cap; hand-drawn-looking highlights; key terms as a glossary of cards with a gold top rule; examples in a dashed "story" box with an italic serif voice; "Why this matters" in a gold band; chapter dots at the top; previous/next cards with arrows. Toolbar: level, EN/ES, A−/A+, light/dark, save, settings; it hides while scrolling down. |
| Phone | Native-style bottom bar with a gold pill on the active tab; all controls at least 44 px; no sideways scrolling at 375 px. |

**Accuracy warnings kept (checked in the browser):** "Legal status unconfirmed" badge and banner (2026-16403, EN "Legal status unconfirmed" / ES "Situación legal sin confirmar"), "Explanation awaiting fact check", "No plain-language explanation yet", the "automated AI source check … not reviewed by a lawyer" line, the not-legal-advice disclaimer, stale-data warnings ("this information is 385 hours old…" in offline mode), and "Federal Register effective date" wording. These labels now also appear on the compact homepage rows.

**Limitations of the redesign:** no web fonts are loaded (privacy and offline use), so the serif face depends on the device (Iowan Old Style on Apple devices, Palatino or Georgia elsewhere). Not tested on a real iPhone, with a screen reader, or in Firefox. Browser testing used the desktop app's preview browser (Chromium) with emulated sizes.

---

## Version 4.0 (Phase 1): Track My Process, Explain It Simply, 12 languages, privacy (December 1, 2026)

**Backup before changing anything:** git tag `v3.0-pre-tracker`. Existing content, data, legal text and warnings were not changed; all earlier features still work (see TESTING_NOTES Part 2h).

| Requirement | What was built | Honest limits |
|---|---|---|
| Track My Process page and searchable dropdown | `#/track`: a keyboard-accessible combobox over 96 processes in 10 groups (all categories in the request, plus ESTA, I visas, I-539, SB-1, PERM, I-130/I-129F/I-140 petitions, I-751/I-829). Each is labeled by what it is: temporary visa, immigrant visa, petition, application, request, status, program, court process, or processing step. Search by name, code, or form number. | The catalog was built from the State Department visa directory and USCIS forms directory, but those pages block automated access, so it is a hand-maintained file (`static/data/processes.json`), not a live copy. |
| Personalized dashboard | Only the fields that apply are shown (filing date, citizenship, chargeability, USCIS office, consulate, priority date, inside/outside the U.S., Visa Bulletin answer, appointment answer). Several processes can be followed (for me, spouse, parent, child, sibling, someone else). Saved only in the browser. | No names or ID numbers are asked for, by design. |
| Processing times and status indicators | Waiting time from the filing date; the official estimate the user copies from the official tool; indicators: within / past the published time, documented disruption, waiting for an appointment (your answer), visa line backlog (your answer), official time not available, not enough information; case-inquiry guidance (e-Request) and links to every official tool. | USCIS processing times, Case Status, Visa Bulletin, NVC, IV scheduling and CEAC have no free public data service and block automated requests (HTTP 403 to scripts on Dec 1, 2026), so NewsLens does not download or scrape them. Historical processing-time changes are not shown (no reliable free source). No approval date is ever predicted. |
| "Why is my application taking so long?" | Three separate tiers: confirmed disruptions matching the user's answers (only from `disruptions.json`, sourced and checked), possibly related developments (Federal Register, USCIS news, bills, Daily News, matched by form number, visa code and keywords, tagged by type of delay, with all 8 questions answered), and background reading. The exact required sentence appears when nothing is confirmed. | Only one verified disruption exists today (CDC entry suspension). Keyword matching can include items that do not apply; each item says so. Independent journalism feeds are not connected yet (Phase 2); the filter says so. |
| News filters and refresh | Date (24 h, 7, 30, 90 days, custom), government vs journalism, agency, type of delay; duplicate removal; last successful download times; failed sources are named and the page never claims nothing happened. | Automatic tagging uses keyword rules, not a model. |
| Package-tracker timeline | 19 timeline templates (consular visa, petition-based visa, K-1, family and employment immigrant visas, EB-5, adjustment, DV, naturalization, asylum, refugee, parole, court, appeals, administrative processing…). Steps are marked only by the user and labeled "you mark these steps yourself"; nothing is marked by elapsed time. | NewsLens cannot see real case status. |
| My Immigration Journey | Several followed processes; home page cards with status and "N new since your last visit" (based on matched developments newer than the last visit); saving developments to My Library. | Stored only in this browser. |
| Explain It Simply | Home page search bar and `#/explain`: 73 entries with the 5 required parts and official sources; handles spelling mistakes, abbreviations, synonyms, and questions; clickable underlined words across the site open a small explanation. Unknown questions get "no checked explanation yet" plus the library search and the USCIS glossary. Queries are not stored, not put in the URL, and not sent anywhere. | The knowledge base is only as large as the checked entries; it does not generate answers. |
| 12 languages | Language picker with native names (no flags); RTL for Arabic and Urdu; per-script system fonts (no downloads); remembered after refresh; search and Explain It Simply work in the chosen language. | Interface, catalog, timelines and glossary are machine-translated (Claude subagents) and labeled "awaiting review"; Spanish is AI-written and unreviewed. Library chapters, legal explanations and news summaries are not yet translated beyond English/Spanish (Phase 2) and show the English original with a notice. |
| Free translation system | Plain JSON files, cached, no API at run time; `tools/check_translation.py` protects placeholders, form numbers, visa codes and numbers. Free local models (Argos Translate, NLLB-200, Opus-MT) are documented as optional. | No local model was installed (needs your permission). |
| Privacy | No accounts or identifiers; everything local; private mode (saves nothing, forgets on exit); Clear my data; no cookies, analytics, ads, third-party scripts, or downloaded fonts; local server no longer logs each request; Privacy page explains hosting-log and network limits. | GitHub Pages (the public host) and internet providers can still see IP addresses and requests. |
| Simple language | Simple is the default reading level; glossary sentences are short (a test fails any glossary sentence over 34 words). | Reading level was not measured with a formal readability tool in every language. |
