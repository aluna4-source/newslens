# Content Accuracy Review: Round 1 (2026-11-12)

**What was reviewed:** 3 library chapters, chosen as the testing checklist suggests:

| Chapter | Why it was chosen |
|---|---|
| Asylum → "What Is Asylum?" | Stable legal basics |
| DACA → "DACA Today" | Time-sensitive |
| Know Your Rights → "If Immigration Officers Come to Your Home" | Safety-critical |

**How it was reviewed:**
1. Three independent Claude fact-checkers were used. They didn't write the chapters and were told to look for errors. Each one listed every factual claim in the chapter (all three levels, English and Spanish), fetched the cited sources, and gave each claim a verdict: Supported, Partly supported, Not found, or Contradicted.
2. Claude Code then **re-checked the most serious findings** against the actual pages (marked ✅ below).
3. **You** still need to do the human spot-checks in the last section before this counts as your review.

**Status:** All Round 1 corrections were applied on 2026-11-12, with your approval. The chapters were then checked again from scratch (Round 2, near the end of this file), and the small problems Round 2 found were also fixed. Copies of the chapters before any fixes were kept during the session, in case anything needs to be compared or undone.

---

## Summary

| Chapter | Claims checked | Supported | Partly | Not found | Contradicted | Severity of worst problem |
|---|---|---|---|---|---|---|
| What Is Asylum? | 20 | 12 | 6 | 2 | 0 | **High**: leaves out the 1-year filing deadline and the suspension of the refugee program |
| DACA Today | 21 | 19 | 2 | 0 | 0 | **Medium**: accurate quotes, but out of date on 2025–2026 court filings and a 2026 proposed rule; uses an unofficial copy of a government report |
| Officers at Your Home | 24 | 14 | 6 | 3 | **1** | **High (safety)**: reverses what its source says, and leaves out that ICE claims it can enter some homes with its own warrant |

**What went well:**
- Every quote attributed to USCIS on the DACA page appeared **word for word** on the page.
- All statute citations (INA § 208 = 8 U.S.C. § 1158, and so on) were correct.
- Every example was clearly labeled as invented.
- No chapter gave individualized legal advice, and the tone was neutral.

**What went wrong:**
- **Omissions.** Important limits and newer developments were left out. The helpers were told to leave out what they couldn't verify, and some important facts were among them.
- **Softened wording.** For example, "must" became "generally".
- **Misattribution.** In the Know Your Rights chapter, some advice was credited to the wrong document, and one sentence said the **opposite** of its source.

---

## Chapter 1: "What Is Asylum?"

| # | Problem | Evidence | Proposed correction |
|---|---|---|---|
| A1 | **The 1-year filing deadline is left out.** The chapter only says "subject to certain limits." | ✅ USCIS Asylum page: "file a Form I-589 within 1 year of your arrival to the United States." | Simple: add one sentence about the time limit. Standard: "…subject to limits, including a general deadline to apply within one year of arrival (with some exceptions) and bars to eligibility." Detailed: cite INA § 208(a)(2)(B), the exceptions in (a)(2)(D), and the bars in § 208(b)(2). |
| A2 | **Refugee admissions are suspended**, but the chapter and its example present the refugee program as open | ✅ USCIS Refugees page: Executive Order 14163 "suspended entry of refugees… through… USRAP as of January 27, 2025" | Add a dated time-sensitive note, and set the chapter to time-sensitive |
| A3 | "Generally need a referral" softens a firm rule | ✅ USCIS: "You must receive a referral" | Change to "must receive a referral" in English and Spanish ("deben recibir una remisión") |
| A4 | "May apply for a green card one year after the grant" | ✅ USCIS: "You may be **approved** for a Green Card 1 year after being granted asylum" | Change "apply for" to "be approved for" |
| A5 | Refugee status is described as protecting people "still outside the United States." Under the main definition, they must also be outside **their own country**. | 8 U.S.C. § 1101(a)(42)(A) | "…people who are outside both the United States and their home country (with rare exceptions)." Example: "Luis has fled to a neighboring country." |
| A6 | Definition of persecution: "The law does not list every type of harm" suggests the law gives a partial list. It doesn't define persecution at all. | INA § 101 | "The INA does not define 'persecution'; officials and courts decide case by case." |
| A7 | Detailed: "may be granted to an applicant who meets this definition" leaves out the procedure requirement | 8 U.S.C. § 1158(b)(1)(A) | Add "…who applied in accordance with the required procedures" |
| A8 | Spanish: "suspensión de la expulsión (withholding of removal)" can be confused with a different, older form of relief | — | Use "suspensión (retención) de la remoción" and keep the English term |

## Chapter 2: "DACA Today"

| # | Problem | Evidence | Proposed correction |
|---|---|---|---|
| D1 | **Out of date on the court case.** It says NewsLens found no newer developments. In fact the parties filed new briefs (Sept 2025 – Jan 2026), and the court hasn't ruled as of Sept 17, 2026. | Court docket (reviewer read a third-party copy on CourtListener, **not yet confirmed on the official court system**) | Add a dated line: the case is fully briefed and awaiting a decision; no modified order as of the last docket entry checked |
| D2 | **Missing a 2026 proposed rule** that would affect DACA-based work permits | ✅ Federal Register 2026-11285 (June 5, 2026, **Proposed Rule**): its main changes "do not apply to employment authorization based on a grant of DACA," but some general discretionary provisions (such as criminal history and biometrics) "do apply" | Add a dated, carefully worded note: proposed, not final; some parts would apply to DACA work permits |
| D3 | **Uses an unofficial copy** (everycrsreport.com) of a Congressional Research Service report | The reviewer found the official address: https://www.congress.gov/crs-product/LSB11369 (blocked to automated checks) | Replace it with the official link after **you** confirm it opens in your browser |
| D4 | "Not being processed **anywhere**" goes beyond USCIS's wording | USCIS: "will not process initial DACA requests at this time" | Quote USCIS exactly, and add "the page does not mention any state exception" |
| D5 | The USCIS page date (January 24, 2025) is unreliable. A government report in Sept 2025 saw a different date on the same page. | CRS report | Say "date shown on the page when accessed" |
| D6 | Spanish: "una orden judicial que frena el programa" says the order stops the program, but renewals continue. A Spanish translation is also shown in quotation marks as if it were USCIS's own words. | — | "una orden judicial que prohíbe hacer algo (injunction)"; label quoted translations "(traducción)" |

## Chapter 3: "If Immigration Officers Come to Your Home" (most serious)

| # | Problem | Evidence | Proposed correction |
|---|---|---|---|
| K1 | **Says the opposite of its source.** The chapter says the ILRC "notes that information gathered may still be used in immigration proceedings." | ✅ ILRC: "you might be able to use the information to **defend yourself** in immigration proceedings" | Correct to match the ILRC wording |
| K2 | **Leaves out ICE's own position on entering homes.** The chapter says ICE's FAQ "does not address" home entry. That's true of the FAQ ✅, but it hides that ICE reportedly claims an I-205 warrant allows entry into the home of someone with a final removal order. | Reported, **not yet confirmed from an official document**: a May 12, 2025 ICE memo (reported by AP, Jan 2026), a DHS statement (Feb 4, 2026, reported by FactCheck.org), and a federal court case (*Gibson v. Bondi*, D. Minn., Jan 2026) finding one such entry unlawful | Add a dated, clearly attributed note: what ICE/DHS reportedly says, what advocates say, and that courts are deciding it. **Confirm from official sources first**: the DHS press release and the court order. |
| K3 | **Safety.** The Simple level and the example say an ICE warrant "alone does not let officers come inside," with no caution. A reader with a final removal order could face a forced entry. The advice not to physically resist appears only at the Detailed level, and with the wrong source. | ILRC FAQ and flyer | Simple: add "ICE says it can enter in some cases with a final deportation order; courts are deciding this. Do not physically resist." (attributed) |
| K4 | Advice credited to the wrong document: "not resisting physically" and "recording details afterward" aren't in the cited flyer, and the badge-number tip was for bystanders on the street | ILRC flyer and FAQ | Credit each piece of advice to the document that says it |
| K5 | The Simple level gives direct orders ("Do not sign anything…") without saying who recommends this | — | "Rights groups suggest: …" |
| K6 | Form titles ("Warrant for Arrest of Alien", "Warrant of Removal/Deportation") aren't in any cited source | ICE FAQ shows only "I-200" and "I-205" | Remove the titles or add an official source for them |
| K7 | Spanish: "Abrir la puerta puede parecer que aceptas" is ungrammatical; "el FAQ" sounds unnatural | — | "Abrir la puerta puede dar a entender que aceptas"; "las preguntas frecuentes" |

---

## How the corrections were applied (Round 1 → fixes)

All 21 corrections (A1–A8, D1–D6, K1–K7) were applied. Before writing anything, Claude Code checked the facts it was adding against the sources:

| Fix | What was checked first | Result |
|---|---|---|
| A1 one-year deadline | 8 U.S.C. § 1158(a)(2)(B), (D), (E) and (b)(2) on law.cornell.edu | Wording confirmed; added at all 3 levels |
| A2 refugee suspension | USCIS Refugees page (EO 14163 alert) | Confirmed; chapter now marked time-sensitive |
| D1 court case | The court docket (CourtListener copy): every order since July 2025 was listed | Only procedural orders through Sept. 17, 2026; no order changing the injunction |
| D2 2026 proposed rule | Federal Register document 2026-11285, full text | The rule's main changes **do not** apply to DACA, but its criminal-history and biometrics changes **do**. Written that way, with "proposed, not final." |
| D3 official report link | The unofficial copy links to congress.gov/crs-product/LSB11369 | Official link is now the main source; the copy is kept as a backup |
| K1 reversed sentence | ILRC FAQ text | Corrected to the ILRC's actual words |
| K2 ICE's position | **Official DHS press release** (Feb. 4, 2026) and **Sen. Blumenthal's official release** (Mar. 31, 2026) | DHS position confirmed and quoted. The May 2025 memo and the May 2026 "pause" come only from news reports (NBC News, Law360), so the chapter labels them as reported. |
| K3 safety caution | Searched for a source saying "do not physically resist" | **None found**, so that exact advice was not added. The chapter instead gives the ILRC's sourced advice to stay calm and the DHS/ILRC disagreement at the Simple level. |

## Round 2: re-check after fixes (2026-11-12)

Three new fact-checkers (not the ones from Round 1) checked the corrected chapters from scratch.

| Chapter | Claims | Supported | Partly | Not found | Contradicted |
|---|---|---|---|---|---|
| What Is Asylum? | 32 (was 20) | 27 | 2 | 3 | 0 |
| DACA Today | 52 (was 21) | 47 | 2 | 3 | 0 |
| Officers at Your Home | 35 (was 24) | 28 | 3 | 3 | **1** |

The claim counts went up because the fixes added content (deadlines, exceptions, court filings, DHS's position).

**The one contradiction was an error Claude Code introduced while fixing the chapter.** It dated Sen. Blumenthal's letter March 18, 2026, by taking the first date on the web page. That was actually the date of the confirmation hearing; the letter is dated **March 31, 2026**. The reviewer caught it, and Claude Code confirmed and fixed it. This is a good example for your write-up of why corrections also need checking.

**Other Round 2 findings, all fixed:**
- **Asylum:** two awkward Spanish phrases that Claude Code had added (a confusing note about "suspension of deportation"; "reasentaron de forma permanente" for the legal term "firmly resettled"); "the most important limit" changed to "one key limit"; "refugee status is for…" softened to "usually for…"; the 2-year family-petition deadline added.
- **DACA:** "the parties filed briefs between September 2025 and **January 2026**" was wrong. The parties finished in **November 2025**; the January filing was from an outside group (amicus). Also fixed: Spanish translations shown in quotation marks as if they were official, an overstated Spanish gloss of "forbearance", and the definition of "renewal".
- **Know Your Rights:** the senator's letter date (above); "paused the practice **to assess it**" (the reviewer could see only part of the paywalled Law360 article, and "to assess it" wasn't in the visible text); "They suggest…" right after the DHS sentences could be read as DHS advice, so it now says "Rights groups suggest…"; the ILRC's "write it down" advice is now credited to its answer about unlawful stops; unsourced phrases removed ("people often make a plan…", "courts may be asked to decide"); a Spanish grammar error fixed; "(warrant)" added so "orden" isn't confused with a removal order. The reviewer also noticed that the ICE website shows a funding-lapse notice, which is now in the time-sensitive note.

**What remains "not found" (accepted):** general statements such as "many people get help from a lawyer" and standard legal definitions ("remand", "injunction") that aren't in the cited pages. These are low-risk. A future round could add a legal-dictionary source.

**Then:** Round 3 (below).

---

## Round 3: re-check after the Round 2 fixes (2026-11-12)

Three more new fact-checkers checked the chapters from scratch, paying extra attention to dates and to news reports behind paywalls.

| Chapter | Claims | Supported | Partly | Not found | Contradicted |
|---|---|---|---|---|---|
| What Is Asylum? | 39 | 34 | 3 | 2 | 0 |
| DACA Today | 34 | 31 | 3 | 0 | 0 |
| Officers at Your Home | 44 | 34 | 7 | 2 | **1** |

**Contradiction found and fixed:** the Know Your Rights time-sensitive note said the senator "asked for [the memo] to be rescinded." His letter actually asked the Secretary to **confirm that it had already been** rescinded. The Detailed level had this right; the note, rewritten in Round 2, didn't.

**Other findings checked by Claude Code on the source pages, then fixed:**
- **Asylum:**
  - The statute says a person who *fears* forced abortion or sterilization is deemed to have a well-founded *fear of* persecution, not to have *been* persecuted. The chapter blurred the two.
  - The USCIS I-589 page describes a filing fee and a **non-waivable Annual Asylum Fee** (Public Law 119-21); USCIS "cannot approve" an application while an issued fee remains unpaid. This was missing and is now in the time-sensitive note.
  - Spanish terms now match **USCIS's own Spanish pages**: "suspensión de remoción", "referido", "remoción expedita", "temor creíble". The Round 2 and Round 3 reviewers had disagreed on one of these, so USCIS's usage decided it.
- **DACA:** wording precision only. "Finished briefing" became "filed their last responses and replies". "Could affect some DACA work permits" became "would add some new conditions". Two explanations that appeared only in the Spanish were removed.
- **Know Your Rights:**
  - Law360's visible text doesn't mention a "letter", so "NewsLens could not see that letter" became "could not read the full paywalled article or the Secretary's own statement".
  - NBC says the memo "reads that it is from" Lyons, not that he signed it.
  - The flyer's warning was restored in full: signing "could eliminate your right to speak with a lawyer or have a hearing".
  - Three legal statements made in NewsLens's own voice are now attributed to the ILRC or rewritten.
  - A Spanish sentence that made it sound as if the senator were the DHS Secretary was fixed.
- **Safety caution, now with an official source:** ICE's own FAQ says officers "use reasonable and necessary force when someone resists arrest." This is now at all three levels, attributed to ICE. In Round 1 no source could be found for "do not physically resist", so the chapter quotes ICE rather than giving unsourced advice. The chapter also now includes ICE's statement that officers "cannot show the warrants they are executing to people who aren't named or involved."

### Trend across the three rounds

| Chapter | Contradicted: R1 → R2 → R3 | Share fully supported: R1 → R2 → R3 |
|---|---|---|
| What Is Asylum? | 0 → 0 → 0 | 60% → 84% → 87% |
| DACA Today | 0 → 0 → 0 | 90% → 90% → 91% |
| Officers at Your Home | 1 → 1 → 1 | 58% → 80% → 77% |

**What this shows:**
- The chapters improved most between Rounds 1 and 2.
- Every round of fixes created a few **new** small errors, all in newly added or rewritten sentences (dates, how a news report is worded, translations). Each was caught by the next independent check.
- The Know Your Rights chapter, built on a fast-moving story told mostly through news reports and paywalled articles, kept producing one wording error per round.
- A person, ideally a legal-aid lawyer, should review it before real families rely on it.

**Accepted as "not found":** general statements ("many people get help from a lawyer"), the plain-language explanation of what a particular social group is, and standard legal definitions. These are low-risk and supported by general legal knowledge, not by the cited pages.

---

# Part B: the other 24 chapters (2026-11-12 to 11-13)

All 24 remaining chapters went through the same process, using a written procedure every reviewer and fixer followed ([content/FACT_CHECK_GUIDE.md](content/FACT_CHECK_GUIDE.md)):

1. **Round 1:** 8 independent fact-checkers, each handling 2–4 chapters, checked every claim in English and Spanish against the cited sources.
2. **Fixes:** one fixer per book file (so no two edited the same file). Each fixer re-checked every high- and medium-severity correction on its source before applying it and **skipped anything it couldn't confirm**. Claude Code personally re-checked the riskiest fixes.
3. **Round 2:** new fact-checkers re-checked all 24 chapters from scratch, and their findings were fixed the same way.
4. **Round 3:** only for the one chapter where Round 2 still found a contradiction.

## Results

| Chapter | Round 1 supported | Round 2 supported | Round 1 → 2 contradicted | Round 1 → 2 High findings |
|---|---|---|---|---|
| Asylum: Who May Qualify | 22/29 (76%) | 27/30 (90%) | 0 → 0 | 0 → 0 |
| Asylum: Application Process | 29/35 (83%) | 39/43 (91%) | 0 → 0 | 10 → 0 |
| Asylum: Deadlines and Exceptions | 20/26 (77%) | 31/32 (97%) | **1** → 0 | 4 → 0 |
| Asylum: Interviews and Court | 36/40 (90%) | 40/41 (98%) | 0 → 0 | 0 → 0 |
| Asylum: Recent Policy Developments | 21/28 (75%) | 22/25 (88%) | 0 → 0 | 0 → 0 |
| DACA: What Is DACA? | 21/24 (88%) | 30/32 (94%) | 0 → 0 | 3 → 0 |
| Visas: Status and Admission | 22/25 (88%) | 37/42 (88%) | 0 → 0 | 3 → 0 |
| Visas: Common Categories | 28/31 (90%) | 45/46 (98%) | 0 → 0 | 0 → 0 |
| Green Cards: What Is a Green Card? | 20/23 (87%) | 21/22 (95%) | 0 → 0 | 0 → 0 |
| Green Cards: Ways to Get One | 25/30 (83%) | 29/32 (91%) | 0 → 0 | 0 → 0 |
| Green Cards: Adjustment vs. Consular | 26/31 (84%) | 34/36 (94%) | 0 → 0 | 1 → 0 |
| Citizenship: Ways to Become a Citizen | 19/23 (83%) | 22/25 (88%) | 0 → 0 | 2 → 0 |
| Citizenship: Who Can Apply | 21/28 (75%) | 21/22 (95%) | 0 → 0 | 3 → 0 |
| Citizenship: Naturalization Process | 24/27 (89%) | 21/22 (95%) | 0 → 0 | 0 → 0 |
| Removal: What Is Removal? | 20/25 (80%) | 24/27 (89%) | 0 → 0 | 1 → 0 |
| Removal: Relief and Voluntary Departure | 19/25 (76%) | 20/22 (91%) | 0 → 0 | 1 → 0 |
| Courts: What Is Immigration Court? | 23/25 (92%) | 27/29 (93%) | 0 → 0 | 0 → 0 |
| Courts: Notices to Appear and Hearings | 18/23 (78%) | 29/31 (94%) | 0 → 0 | 2 → 0 |
| Courts: Lawyers, Representatives, Appeals | 22/26 (85%) | 29/34 (85%) | 0 → 0 | 2 → 0 |
| Legislation: Where Law Comes From | 26/36 (72%) | 29/33 (88%) | 0 → 0 | 0 → 0 |
| Legislation: How a Bill Becomes Law | 23/31 (74%) | 27/29 (93%) | 0 → 0 | 0 → 0 |
| Legislation: Reading a Bill Page | 19/31 (61%) | 23/29 (79%) | 0 → 0 | 0 → 0 |
| Know Your Rights: Constitutional Rights | 14/22 (64%) | 19/21 (90%) | 0 → 0 | 2 → 0 |
| Know Your Rights: Stopped or Detained | 25/35 (71%) | 26/31 (84%) | 0 → **1** | 3 → 8 |
| **All 24 chapters** | **543/679 (80%)** | **672/736 (91%)** | **1 → 1** | **13 chapters → 1 chapter** |

**Round 3, Stopped or Detained:** 34/38 supported (89%), **0 contradicted**. Its 2 High findings were fixed (see below).

## The most important corrections

All of these were confirmed by Claude Code on the official source before or after the fix:

- **Student, exchange-visitor and media visas:** DHS final rule FR 2026-14439 ended "duration of status" on **September 15, 2026**. F and J admission now runs "up to the program end date, not to exceed 4 years"; I admission is "not to exceed 240 days". The visas chapters had described the old rule.
- **BIA appeal deadline:** EOIR memo PM 26-02 confirms a court struck down the February 2026 cut to 10 days, so the deadline is **30 days**. The chapter also warns that the online regulation text still shows 10.
- **Expedited removal:** the D.C. Circuit's own opinion (No. 25-5320, June 23, 2026) says "We therefore vacate the district court's § 705 stay," with Judge Wilkins partly dissenting.
- **New USCIS asylum interview rules (August 2026), the Annual Asylum Fee, and the September 2026 court order on birthright citizenship:** each was added from official or court documents.
- **The 100-mile border zone (safety-critical):**
  - Round 1 fixed the chapter by quoting the statute (8 U.S.C. § 1357(a)(3)).
  - **That fix left out the Supreme Court's limits**, which Round 2 caught as a contradiction.
  - The Round 2 fix added *Almeida-Sanchez*, *Brignoni-Ponce* and *Martinez-Fuerte*. But it implied that only officers "on patrol" need probable cause or consent to search, which Round 3 caught.
  - The final text adds ***United States v. Ortiz* (1975)**: "at traffic checkpoints removed from the border… officers may not search private vehicles without consent or probable cause."
  - Claude Code confirmed all four opinions on law.cornell.edu.

## Things the process did well

- **A fixer refused a wrong correction.** A Round 1 reviewer said a National Archives link showed an unrelated page. The fixer fetched it twice and found the correct page, "FAQ's About Executive Orders", so it kept the link. Claude Code confirmed the fixer was right.
- **Fixers skipped what they couldn't confirm.** For example, a reported request for rehearing in the expedited-removal case was left out, because the only confirmation came from the plaintiffs' own lawyers. A claim that reconciliation bills always pass by simple majority was dropped because the cited glossary doesn't say it.
- **Reviewers found newer developments the writers had missed:**
  - a pending government motion in the birthright citizenship case;
  - the text of USCIS memo PM-602-0199, which the previous fixer couldn't open;
  - a July 2026 appeals-court order.
- **Spanish terms now match USCIS's official Spanish pages:** suspensión de remoción, referido, remoción expedita, temor creíble, Notificación de Comparecencia, grupo social en particular.

## Things that went wrong

- **Fixes created new errors**, as with the first three chapters:
  - the 100-mile passage needed two more rounds;
  - a Round 1 fix said biometrics appointments can be rescheduled "only for exceptional circumstances", but that rule applies only after a missed appointment;
  - a citizenship note said the government asked for a pause "while it appeals", but no appeal had been filed.

  The next independent check caught every one of them.
- **Usage limits interrupted the work three times.** Each time, the agents resumed where they had stopped, and Claude Code confirmed that no edit had been applied twice.

## What remains

- **Accepted "not found" claims:** general statements and standard definitions that are accurate but not in a cited page (64 partly or not found in Round 2, out of 736 claims).
- **Congress.gov blocks automated reading**, so a few statements about how its bill pages look could only be reworded cautiously. Check them in a browser (spot-check 9 below).
- **Time-sensitive items to re-check soon:**
  - The Supreme Court considered petition **No. 26-239** (the asylum proclamation case) at its **November 13, 2026** conference. "Who May Qualify" and "What Is Removal?" need updating once its order list is out.
  - The government's pending motion in the birthright citizenship case (CASA), and the reported rehearing request in the expedited-removal case.
- **A legal-aid lawyer should review the Know Your Rights chapters.** They are safety-critical, and the 100-mile passage needed three rounds.

---

## Your human spot-checks (please do these; about 15–20 minutes)

Write the result next to each one. These turn this from an AI review into **your** review.

1. **Asylum (A1):** Open https://www.uscis.gov/humanitarian/refugees-and-asylum/asylum and use Command-F to find "within 1 year". Does it say what A1 says? ______
2. **Refugees (A2):** Open https://www.uscis.gov/humanitarian/refugees-and-asylum/refugees. Is the alert about Executive Order 14163 at the top? ______
3. **DACA quotes:** Open https://www.uscis.gov/DACA. Do the renewal and initial-request sentences match what the chapter quotes? ______
4. **DACA report (D3, now the chapter's main link):** Does https://www.congress.gov/crs-product/LSB11369 open in your browser, with the title "Deferred Action for Childhood Arrivals (DACA): Litigation Status Update"? ______
5. **Know Your Rights (K1):** Open https://www.ilrc.org/community-resources/know-your-rights-faq and find "defend yourself". Does it say what K1 says? ______
6. **Spanish:** Read the Spanish Simple level of one chapter aloud. Does it sound natural? Ask a Spanish speaker if you can. ______
7. **Know Your Rights (K2):** Open https://www.dhs.gov/news/2026/02/04/dhs-sets-record-straight-administrative-warrants-and-american-public-support and find "only when". Does the chapter quote it correctly? ______
8. **Stopped or Detained, 100-mile passage:** Open https://www.law.cornell.edu/supremecourt/text/422/891 and find "may not search private vehicles". Does the chapter's Simple level now say that checkpoint officers still need probable cause or your OK to search? ______
9. **Reading a Bill Page:** Open any bill on congress.gov in your browser. Does what the chapter describes match what you see? ______
10. **Your judgment:** Of the problems above, which would most mislead a real family? ______

---

## Spot-check status (November 13, 2026)

Claude Code completed every spot-check that a program can do by fetching the official page. It searched today's live page for the exact words. The rest need a person, because either the site blocks automated access or the check is a human judgment.

| # | Check | Result | Done by |
|---|---|---|---|
| 1 | USCIS Asylum page says "within 1 year of your arrival" | **Confirmed** | Claude Code (automated fetch) |
| 2 | USCIS Refugees page shows the Executive Order 14163 alert | **Confirmed** | Claude Code (automated fetch) |
| 3 | USCIS DACA page: "will continue to accept initial requests but will not process initial DACA requests at this time" and "continue to accept and process DACA renewal requests" | **Confirmed**, word for word | Claude Code (automated fetch) |
| 4 | congress.gov/crs-product/LSB11369 opens with the DACA litigation title | **Not done.** Congress.gov returned "403 Forbidden" to automated requests, and the preview browser can't open outside sites | **You**, in a normal browser |
| 5 | ILRC FAQ says "defend yourself in immigration proceedings" | **Confirmed** | Claude Code (automated fetch) |
| 6 | The Spanish sounds natural | **Not done.** Needs a human reader, ideally a native Spanish speaker | **You** or a Spanish speaker |
| 7 | DHS press release says ICE enters homes "only when the alien has received a final order of removal" | **Confirmed** | Claude Code (automated fetch) |
| 8 | *Ortiz* says officers "may not search private vehicles without consent or probable cause", and the chapter's Simple level says checkpoint officers still need probable cause or your OK to search | **Confirmed**, both | Claude Code (automated fetch and file check) |
| 9 | A Congress.gov bill page matches what "Reading a Bill Page" describes | **Not done.** Same 403 block as #4 | **You**, in a normal browser |
| 10 | Which remaining problem would most mislead a family | **Not done.** A judgment call | **You** |

Also re-checked today: **Supreme Court No. 26-239.** The docket shows "DISTRIBUTED for Conference of 11/6/2026" and then "DISTRIBUTED for Conference of 11/13/2026", with **no order or decision** recorded. The two chapters that mention it now say exactly this, dated, and NewsLens does not assume any outcome.

---

## Next steps

- [ ] You do the spot-checks above
- [x] Approve corrections (approved "Fix all corrections"; applied 2026-11-12)
- [x] For K2, confirm the ICE/DHS position from an official source (DHS press release, Feb. 4, 2026)
- [x] Round 2 re-check done; its findings fixed
- [x] Round 3 re-check done; its findings fixed
- [ ] Have a legal-aid lawyer review the Know Your Rights chapter (the only chapter that still produced a contradiction in Round 3)
- [x] Reviewed the other 24 chapters the same way (Part B: Round 1, fixes, Round 2, and Round 3 where needed)
- [x] Re-checked No. 26-239 on November 13, 2026: relisted for the 11/6 and 11/13 conferences, no decision yet; both chapters updated
- [x] Re-checked No. 26-239 after the November 13 order list: **certiorari granted, limited to Questions 1 and 2**; both chapters updated November 15, 2026
- [ ] You: spot-checks 4, 6, 9 and 10 above

---

# Part C: explanation library review and chapter corrections (November 13–15, 2026)

Version 2.2 added a library of plain-language explanations for the 12 followed bills and 23 Federal Register documents (`content/explanations/`; rules in `content/explanations/EXPLANATION_GUIDE.md`). Each file was **written** by one Claude subagent from the primary official document and **checked** by a different subagent, sentence by sentence and in both languages. The main session re-checked the most important corrections itself. The full results table and the list of caught errors are in PRODUCT_AUDIT.md ("Version 2.2").

**Result:** 32 of 35 verified. 3 awaiting review (public charge 2026-14539, civil penalties 2026-21024, birthright citizenship order 2026-16403), because later court activity couldn't be confirmed from court records. Unverified files are never shown on the site.

## Chapters corrected because of what the explanation review found

| Chapter | Problem | Fix | Source |
|---|---|---|---|
| Visas: "Visas, status, and admission" (detailed level, example, time-sensitive note) and "Common visa categories" (time-sensitive note), EN + ES | Said a DHS rule "effective September 15, 2026 replaced" duration of status (D/S) for F, J, and I nonimmigrants | The rule was **postponed by court order on September 14, 2026**, before it took effect; the chapters now describe it as a rule that *would* replace D/S, explain the court order, and note the government's appeal | Order, *Presidents' Alliance on Higher Education and Immigration v. DHS*, D. Mass. No. 1:26-cv-13799-FDS, Doc. 51 (read in full by the main session); added to both chapters' sources |
| Green cards (time-sensitive note), ES | "vigente desde el 18 de septiembre de 2026" stated the public charge rule is in force; the English only reported USCIS's announcement | Both languages now say "with an effective date of September 18, 2026", add that lawsuits have been reported, and say NewsLens hasn't confirmed its current status from court records | USCIS news release (existing source); no court record found |
| Citizenship (time-sensitive note), EN + ES | Cited an "October 20, 2026" docket entry that the November 15 checker could not re-confirm (the docket was inaccessible) | Now says only what was read (the government's October 6, 2026 reply) and that the docket couldn't be checked on November 15 | CASA filings ECF 181–193 (CourtListener RECAP copies) |

Checked and **left unchanged**: the Immigration Courts chapter says the February 2026 BIA rule's 10-day appeal deadline was vacated and 30 days applies. The court order (D.D.C. No. 26-696, Doc. 33, read by the main session) confirms this; it also vacated mandatory summary dismissal and issue waiver, which the chapter doesn't claim are in effect.

## Still open from Part C

- [ ] Check later court orders for the 3 awaiting-review items (needs PACER or a CourtListener account).
- [ ] A lawyer's review of the explanations (none has been done).
- [ ] A Spanish speaker's read of the explanation Spanish (spot-check 6 applies here too).

---

# Part D: awaiting-review items, the first news edition, and chapter updates (November 15, 2026)

**Awaiting-review explanations re-checked** by a new independent subagent, with the main session reading the key court filings itself (details in PRODUCT_AUDIT.md, "Version 2.4"):

| Item | Result | Deciding evidence |
|---|---|---|
| 2026-14539 public charge | **Verified** | S.D.N.Y. joint letter, Doc. 57 (Oct. 2, 2026): "There are no outstanding motions"; docket entries through Nov. 13 show no blocking order |
| 2026-21024 civil penalties | **Verified** (main session corrected the motion's name and removed an unsupported phrase) | D. Mass. Docs. 114 and 130; the stay names only the interim rule; the TRO motion against the final rule is being briefed |
| 2026-16403 birthright citizenship | **Still awaiting review** (the checker proposed verifying; the main session declined) | Records end at Oct. 20, 2026 (Doc. 194); a later ruling can't be ruled out |

**First Daily Immigration News edition (Nov. 15, 2026):** 5 stories drafted by a writer subagent, then checked by a separate subagent. The checker corrected every story: a renewal count ("7th renewal" was actually the 6th continuation), a prediction removed ("could still be challenged in court"), an unsupported date removed ("ended September 30, 2026"), "very likely" corrected to the Court's "exceedingly likely", and a statement attributed to the government's petition rather than stated as fact. The main session then checked the core facts of each story against the primary source.

**Chapters corrected:**
- Asylum ("Who May Qualify") and Deportation & Removal ("What Is Removal"): No. 26-239 is no longer "pending"; the Court granted review on Nov. 13, 2026 (order list read by the main session).
- Green cards ("Adjustment vs. consular processing"): public charge litigation status now stated from court records.

**Open:** a PACER check for 2026-16403; a lawyer's review; a Spanish speaker's review of the news summaries.
