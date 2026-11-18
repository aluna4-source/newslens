# NewsLens plain-language explanation library

Every immigration bill or policy document NewsLens tracks can have **one explanation file**. It explains what the item actually does, for someone with no legal background, in English and Spanish.

- Bills: `content/explanations/bills/<congress>-<type>-<number>.json`, for example `119-s-5.json`.
- Policy documents: `content/explanations/policy/<federal-register-document-number>.json`, for example `2026-14439.json`.

The website shows an explanation **only if `review.status` is `"verified"`** (its content was checked). Each item is in one of four states, each with its own label (English / Spanish):

| State | When | What the site shows |
|---|---|---|
| `not_written` | no file exists | "No plain-language explanation yet" + the official facts |
| `awaiting_review` | file is a `draft` or `awaiting_review` | "Explanation awaiting fact check" + the official facts (the explanation is hidden) |
| `status_unconfirmed` | content verified, but `legal_status_check.result` is `unconfirmed` | the explanation, under a prominent "Legal status unconfirmed" warning that says what is uncertain and what would confirm it |
| `verified` | content verified and legal status `confirmed` / `not_applicable` (or checked before Nov 2026) | the explanation, with the check dates |

**Two different checks.** Confirming what a document *says* (the content check) is not the same as confirming it is *in effect today* (the legal-status check). Publication of an executive order or rule is never, by itself, proof that it is enforceable. See "Legal-status check" below.

**AI checks are not legal review.** Writers and checkers are Claude agents. Their check is recorded as `review.method: "ai_source_check"`, and the site says so on every explanation. Only a qualified person may fill in `human_legal_review`.

## Accuracy rules (most important)

1. **Read the primary source first:**
   - for a rule or notice, the Federal Register document itself: its SUMMARY, DATES, and SUPPLEMENTARY INFORMATION, and the regulatory text when needed;
   - for a bill, the official Congressional Research Service (CRS) summary in the GovInfo bill-status XML;
   - for a presidential document, its text.

   Full text is free:
   - Federal Register: `https://www.federalregister.gov/api/v1/documents/<number>.json` (use `full_text_xml_url` or `body_html_url`);
   - bills: `https://www.govinfo.gov/bulkdata/BILLSTATUS/<congress>/<type>/BILLSTATUS-<congress><type><number>.xml`.
2. **Every factual sentence must be supported by a listed source.** Don't use memory. Use today's real date for `accessed` and `checked_on`.
3. **Explain the substance:** what actually changes, for whom, from when. **Never just restate the title or document type.**
4. **"What was the rule before"** must come from the document's own background section or another official source. If it can't be verified, set `before` to `null`; the site then says the earlier rule isn't described in the reviewed sources.
5. **"Who could be affected"** describes only groups the document or the official summary names. No guesses about numbers or about who will be harmed or helped beyond what the source says.
6. **Status.** Say exactly what the item is:
   - a bill (a proposal in Congress, not law);
   - an enacted law;
   - a proposed rule (not in effect);
   - a final rule (with its effective date);
   - an interim final rule;
   - a presidential action;
   - a notice.

   If a court blocked or vacated it, or it was later changed, and you can verify that from an official or court source, say so with the date. A bill that passed one chamber is **not** law.
7. **Neutral wording.** Describe; don't judge. When the source gives the government's reasons, attribute them ("DHS says…"). Use the source's own words for groups, but explain legal terms in plain language. Quote a loaded term only if you must.
8. **No legal advice.** Don't tell readers what they should do. Nothing like "you qualify" or "you must file".

## Spanish

Natural, clear, neutral Spanish written for the same reader, not a word-for-word translation. Use USCIS's official Spanish terms:
- suspensión de remoción;
- remoción expedita;
- temor creíble;
- Notificación de Comparecencia;
- permiso de trabajo / Documento de Autorización de Empleo (EAD);
- carga pública;
- residencia permanente (green card).

Official titles stay in English. Never present a translation in quotation marks as if it were official text; add "(traducción de NewsLens)".

## File format

```json
{
  "id": "2026-14439",
  "kind": "policy",
  "legal_kind": "final_rule",
  "headline": {"en": "Short plain-language headline, not the official title", "es": "…"},
  "what_happened": {"en": "2–4 sentences: the actual substance.", "es": "…"},
  "simple_terms": {"en": "2–4 short everyday sentences, as if explaining to a family member.", "es": "…"},
  "before": {"en": "What the rule was before, if verifiable.", "es": "…"},
  "what_changes": {"en": ["concrete change 1", "change 2"], "es": ["cambio 1", "cambio 2"]},
  "who_affected": {"en": "Groups named in the source.", "es": "…"},
  "status": {"en": "Is it law / in effect? Exact type, dates, and any verified court action.", "es": "…"},
  "why_it_matters": {"en": "Practical significance, neutral.", "es": "…"},
  "sources": [
    {"title": "…", "publisher": "…", "url": "https://…", "published": "YYYY-MM-DD or null",
     "accessed": "2026-11-13", "supports": "which statements this source supports"}
  ],
  "time_sensitive_note": {"en": "…", "es": "…"},
  "review": {
    "status": "draft",
    "written_by": "…", "written_on": "2026-11-13",
    "checked_by": null, "checked_on": null,
    "notes": "anything left out because it couldn't be verified"
  }
}
```

**Field values:**
- `legal_kind` is one of: `bill`, `enacted_law`, `proposed_rule`, `final_rule`, `interim_final_rule`, `presidential_action`, `notice`.
- `before` may be `null`.
- `time_sensitive_note` may be `null`.
- `what_changes` must have 1–6 items, the same number in English and Spanish.
- `sources` must include at least one official government source (`.gov`), and the item's own primary document.
- For bills, add `"why_introduced": {"en": …, "es": …}`: the sponsor's stated reasons, attributed, or "The official record does not state the reasons."
- Plain text only, no HTML or Markdown.

## Accessibility (for readers new to immigration law)

- Short sentences (aim for under 25 words). One idea per sentence.
- Explain every legal term the first time it appears, in plain words: for example "interim final rule (a rule that takes effect right away, before the agency finishes taking public comments)".
- Spell out abbreviations the first time (USCIS, EOIR, EAD, CBP, ICE, OBBBA/H.R. 1).
- Say who and what concretely: "people applying for a green card" rather than "applicants".
- The Spanish must say exactly the same thing (same facts, numbers, dates, hedges, and the same explanations of terms), in natural Spanish.

## Legal-status check (required for items reviewed from November 2026 on)

Done **separately** from the content check, and recorded in its own block:

```json
"legal_status_check": {
  "result": "confirmed | unconfirmed | not_applicable",
  "checked_on": "2026-11-17",
  "records_through": "2026-11-17",
  "summary": {"en": "What the records show about its current status.", "es": "..."},
  "uncertain": {"en": "Only if unconfirmed: exactly what is not known.", "es": "..."},
  "needed": {"en": "Only if unconfirmed: what source or review would confirm it.", "es": "..."},
  "sources_checked": ["Federal Register documents with the same RIN (searched 2026-11-17)", "..."]
},
"human_legal_review": null
```

What to search, at minimum:
1. **Later Federal Register documents** with the same RIN (regulation identifier number): corrections, delays, withdrawals, a final rule replacing a proposal, a new interim rule. API: `https://www.federalregister.gov/api/v1/documents.json?conditions[regulation_id_number]=<RIN>`.
2. **eCFR** (`https://www.ecfr.gov`): whether the changed regulation text currently appears.
3. **Court records**: CourtListener (RECAP), supremecourt.gov, circuit court opinion pages, for lawsuits about the rule or order.
4. **The agency's own pages** (USCIS, ICE, CBP, EOIR, DOL, State, SSA): whether it says it is applying the rule.

Choosing `result`:
- `confirmed`: the searches support a clear statement of current status (for example "took effect on X; no later change or court order found in the records searched through Y"). Say what was searched; do not claim more than that.
- `not_applicable`: the current-effect question doesn't apply in the usual way, for example a proposal that was replaced by a final rule, a comment-period extension, or a correction. Explain in `summary`.
- `unconfirmed`: a court case, a pending motion, or missing records means current enforceability can't be stated reliably. Then `status` and the other text must **not** say it is in effect or enforceable; the site shows a warning with `uncertain` and `needed`.

`records_through` is the latest date the searched records actually cover, not the date you searched.

## Review workflow

1. A **writer** creates the file with `"status": "draft"`.
2. A different **checker** verifies every sentence against the sources, corrects errors, and then sets either:
   - `"status": "verified"`, with `checked_by`, `checked_on` and `"method": "ai_source_check"`; or
   - `"status": "awaiting_review"`, explaining what couldn't be confirmed in `notes`.
3. Explanations must be re-checked when the item changes: a new status, a court ruling, or a final rule replacing a proposal.

Validate with:
```
.venv/bin/python -c "from explanations import load_all; from pathlib import Path; e,p=load_all(Path('content/explanations')); print(len(e), p)"
```
