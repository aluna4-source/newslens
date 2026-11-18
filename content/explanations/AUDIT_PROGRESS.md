# Audit of "awaiting review" items: progress (started 2026-11-17)

This file records where the November 2026 audit stands, so work can resume after an
interruption. The 38 items are listed in `audit_2026_11.json`. Rules:
`EXPLANATION_GUIDE.md`. Every check here is an **automated AI source check (Claude
agents)**, not a review by a lawyer.

States: `not_written` → `draft` → (checker) `verified` with a legal-status result, or
`awaiting_review` with a reason.

## Step 0: identity check (done 2026-11-17)

All 38 document numbers, titles, document types, publication dates and effective dates
were re-checked against the Federal Register API
(`https://www.federalregister.gov/api/v1/documents/<numbers>.json`). **All 38 match the
app's data.**

The RIN search (`conditions[regulation_id_number]`) found these later documents:

| Item | Later document found | Effect on the audit |
|---|---|---|
| 2025-20278 (public charge, proposed) | 2026-14539 final rule (Jul 20, 2026) | proposal replaced; already explained |
| 2025-18473 (H-1B selection, proposed) | 2025-23853 final rule (Dec 29, 2025) | proposal replaced; final rule is in this audit |
| 2025-19642 (EB-5 fees, proposed) | 2026-20016 final rule (Sep 30, 2026) | proposal replaced; final rule is in this audit |
| 2025-19702 (EAD auto-extension, interim final rule) | 2026-20955 final rule (Oct 14, 2026) | IFR finalized; 2026-20955 is already explained |
| 2026-03932 (BIA appeals, comment-period extension) | **2026-23320 final rule, published 2026-11-17, effective 2026-12-17** | **also affects already-verified 2026-02326**, whose explanation must be re-checked |
| 2026-09289 (signatures, IFR) | correction C1-2026-09289 (Jun 30, 2026) | the explanation must account for the correction |
| 2026-18345 (registration, IFR) | correction 2026-18949 (Sep 16, 2026) | both in this audit |
| 2026-08333 (HR-1 USCIS fees, IFR) | correction 2026-14698 (Jul 21, 2026) | correction in this audit |
| 2025-23970 / 2026-00964 (security bars) | part of a rule history from 2020 (RIN 1615-AC57 / 1125-AB08) | explain in context |

## Batches

| Batch | Items | Status |
|---|---|---|
| 1 | code, labels, tests; 2026-16403 (birthright order) | **done 2026-11-17** |
| 2 | 14 substantive final rules | **done 2026-11-18** (14/14 checked) |
| 3 | 10 proposed rules | **done 2026-11-18** (10/10 checked) |
| 4 | fee notices, corrections, technical items (13) + re-check of 2026-02326 and 2026-20955 | **done 2026-11-18** (15/15 checked) |
| 5 | browser testing, link check, docs | **done 2026-11-18** |

## Item log

| Item | State | Legal status | Notes |
|---|---|---|---|
| 2026-16403 | verified (content) | **unconfirmed** | Content re-checked by a fresh checker 2026-11-17 (several overstatements corrected). Legal status: CASA injunction (Sep 2) for a certified class; government's motion to dissolve/stay undecided in records through Oct 20; Nathan v. Trump (D.D.C.) and Blanca v. Trump (D. Md.) pending. Needs PACER dockets + attorney review. Shown with the "Legal status unconfirmed" warning. |
| 2026-20016 | verified | unconfirmed | EB-5 fees; effective date Nov 30, 2026 not yet reached; earlier EB-5 fees paused by a court (Moody v. Noem, Nov 12, 2025, confirmed from USCIS alert and the rule's preamble) |
| 2026-18345 | verified | unconfirmed | Nathan v. Trump (D.D.C.) asks a court to set it aside (complaint read); CASA injunction pending motion |
| 2026-18949 | verified | not_applicable | correction; follows 2026-18345 |
| 2026-17146 | verified | confirmed | fees checked against the rule's table, eCFR and EOIR's page; spot-checked ($1,060 appeal; 3.4%) |
| 2026-16313 | verified | confirmed | no form made online-only yet; preamble "at least 180 days" vs. regulation "more than 180 days" noted; spot-checked |
| 2026-09289 | verified | confirmed | correction only changed "p.m." to "PM"; spot-checked |
| 2026-02131 | verified | confirmed | visa part expired Sep 30, 2026 by its own terms; spot-checked (64,716) |
| 2026-00830 | verified | confirmed | no lawsuit found |
| 2026-00321 | verified | confirmed | a D.D.C. "Gold Card" case mentions it only as background |
| 2025-23853 | verified | confirmed | Chamber of Commerce brief (D.C. Cir. 25-5473) says this rule is "not at issue here" (spot-checked); Global Nurse Force concerns only the $100,000 fee |
| 2025-19702 | verified | unconfirmed | D.D.C. case dismissed Jun 2, 2026; W.D.N.C. case voluntarily dismissed Jul 2, 2026 (Dkt. 6 read by the main session); a reported C.D. Cal. ruling not confirmed from court records |
| 2025-19655 | verified | confirmed | no lawsuit found |
| 2025-19235 | verified | confirmed | no lawsuit found |
| 2025-16978 | verified | confirmed | a Colorado case cites it only as evidence |
| **2026-20955** (not in the 38) | verified (re-checked 2026-11-18) | unconfirmed | present-tense "in effect" wording removed; legal-status block added; consistent with 2025-19702 |
| **2026-02326** (not in the 38) | verified (re-checked 2026-11-18) | confirmed | updated for final rule 2026-23320 (effective Dec 17, 2026); court history read from the docket (appeal May 7, dismissed Aug 17, notice Nov 17, 2026) |
| 2025-20278 | verified | not_applicable | replaced by final rule 2026-14539 |
| 2025-18473 | verified | not_applicable | replaced by final rule 2025-23853 |
| 2025-19642 | verified | not_applicable | replaced by final rule 2026-20016 |
| 2025-19747 | verified | confirmed | still a proposal (RIN search; current 8 CFR 103.16 has no DNA text) |
| 2026-13392 | verified | confirmed | still a proposal |
| 2026-10082 | verified | confirmed | still a proposal; fee actually charged is $5,300 since Oct 16, 2026 (spot-checked in 2026-20186) |
| 2026-09007 | verified | confirmed | still a proposal; current fee $155 (spot-checked) |
| 2026-17119 | verified | confirmed | still a proposal |
| 2026-19642 | verified | not_applicable | DOJ denial of rulemaking petitions; relabeled "Agency notice" (proposes nothing) |
| 2025-17526 | verified | not_applicable | DOJ withdrawal of 16 proposals + 38 actions (spot-checked); relabeled "Agency notice" |
| 2026-20186 | verified | unconfirmed | ICE fees $5,300 from Oct 16, 2026; a class action (E.R. v. Mullin, D. Md.) reported by plaintiffs' lawyers challenges how the apprehension fee is applied, not confirmed from a court record |
| 2026-20185 | verified | confirmed | CBP fees (parole $1,050; ESTA $40.62; EVUS $31.75; I-94 $30), spot-checked |
| 2026-19841 | verified | confirmed | EOIR fees for DHS forms (I-485 $1,590, spot-checked); D. Md. ruling (Sept 22, 2026, GovInfo) set aside EOIR's collection memo, not the fee amounts |
| 2026-14698 | verified | not_applicable | correction restoring the 30-day deadline for initial asylum-based EADs |
| 2026-16252 | verified | confirmed | technical bond amendment |
| 2026-14560 | verified | not_applicable | paperwork-renewal notice |
| 2026-04136 | verified | confirmed | OCAHO e-filing |
| 2026-03932 | verified | not_applicable | comment-period extension; final rule 2026-23320 (Nov 17, 2026; effective Dec 17, 2026), spot-checked |
| 2026-01868 | verified | confirmed | Gordie Howe bridge port of entry; no official opening date stated |
| 2026-00964 | verified | not_applicable | ratification (security bars); signed Dec 15, 2025 |
| 2025-20295 | verified | unconfirmed | ratification says remaining provisions can't be implemented while the Pangea injunction is in effect; current docket not readable |
| 2025-23970 | verified | confirmed | security bars rule: public-health bars took effect Dec 31, 2025; other parts withdrawn |
| 2025-19983 | verified | confirmed | CBP Form I-418 automation |

**Final tally (2026-11-18):** 38 audited items + 2 re-checks = 40 explanations, all content-checked by an AI source check (none reviewed by a lawyer). Legal status: 23 confirmed, 10 not applicable, 7 unconfirmed (2026-16403, 2026-20186, 2026-20016, 2026-18345, 2025-20295, 2025-19702, 2026-20955).
