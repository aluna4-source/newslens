# NewsLens content guide

This guide describes how library chapters and bill explanations are written and stored. Anyone adding content (a person or an AI helper) must follow it.

## Accuracy rules (most important)

1. **Every legal fact must come from a source you actually read**, and that source must be listed in the chapter's `sources`. Prefer official sources:
   - uscis.gov, justice.gov/eoir (immigration courts), dhs.gov, ice.gov, cbp.gov, travel.state.gov, state.gov
   - congress.gov, govinfo.gov, ecfr.gov (regulations), uscode.house.gov or law.cornell.edu (statutes, e.g. INA = 8 U.S.C.)
   - federalregister.gov, uscourts.gov, supremecourt.gov
   - For "Know Your Rights" only, established nonprofit legal organizations (for example ACLU, ILRC, NILC) are acceptable, labeled as such.
2. **Don't rely on memory** for anything that can change: fees, form editions, deadlines, eligibility dates, program status, court cases, executive actions. Today is **2026-11-12**. If an official page shows something different from what you remember, the official page wins. If you can't verify a fact, leave it out.
3. **Separate general education from time-sensitive rules.** Anything that can change with a new policy, rule, or court decision goes in `time_sensitive_note`, stating what the source said and the date ("As of November 2026, USCIS says…"). Set `time_sensitive: true` on that chapter.
4. **No legal advice.** Never tell the reader they qualify or don't qualify, or what they should file. Use phrases like "people in this situation often speak with an immigration attorney or a DOJ-accredited representative."
5. **Examples are invented and must be labeled as such.** Use a made-up first name and a general situation. Never present an example as a real case or as advice.
6. **Neutral tone.** Describe what laws and policies say and do. No opinions about whether they are good or bad. When something is disputed, attribute each view.
7. Don't invent statistics. Leave numbers out unless a listed source states them.

## Reading levels (genuinely different content)

| Level | Who it's for | Style |
|---|---|---|
| `simple` | Beginners, young readers, new English learners | 2–4 short paragraphs, 8–14 words per sentence, everyday words, every legal term explained in passing. No citations in the text. |
| `standard` | Most adults | 3–5 paragraphs. More detail and conditions. Legal terms used and explained. |
| `detailed` | Students, advocates, people who want precision | 4–7 paragraphs. Specific legal terms, statute and regulation references (e.g. "INA § 208(a)(2)(B), 8 U.S.C. § 1158"), exceptions, and how the parts connect. |

## Spanish

- Write natural, clear, neutral Spanish understandable across Latin America and the U.S. Don't translate word for word.
- Keep official names and form numbers as they are (USCIS, Formulario I-589, Ley de Inmigración y Nacionalidad (INA)). Add a short Spanish explanation in parentheses the first time when helpful.
- Spanish text explains the English sources. It never replaces the official documents, which are usually only in English.

## Library book file format: `content/library/<book_id>.json`

```json
{
  "id": "asylum",
  "topic": "asylum",
  "order": 1,
  "title":    {"en": "Understanding Asylum", "es": "Entender el asilo"},
  "subtitle": {"en": "One-sentence description", "es": "…"},
  "chapters": [
    {
      "id": "what-is-asylum",
      "title":   {"en": "What Is Asylum?", "es": "¿Qué es el asilo?"},
      "summary": {"en": "One-sentence teaser.", "es": "…"},
      "levels": {
        "simple":   {"en": ["paragraph", "paragraph"], "es": ["párrafo", "párrafo"]},
        "standard": {"en": ["…"], "es": ["…"]},
        "detailed": {"en": ["…"], "es": ["…"]}
      },
      "definitions": [
        {"term": {"en": "Persecution", "es": "Persecución"},
         "definition": {"en": "…", "es": "…"}}
      ],
      "example": {"en": "Illustrative example: …", "es": "Ejemplo ilustrativo: …"},
      "why_it_matters": {"en": "…", "es": "…"},
      "time_sensitive": false,
      "time_sensitive_note": null,
      "sources": [
        {"title": "Asylum", "publisher": "U.S. Citizenship and Immigration Services (USCIS)",
         "url": "https://www.uscis.gov/…", "published": null,
         "accessed": "2026-11-12", "supports": "Definition of asylum and the five protected grounds"}
      ],
      "last_verified": "2026-11-12",
      "reading_minutes": 3
    }
  ]
}
```

- `time_sensitive_note`, when used: `{"en": "…", "es": "…"}`.
- `published`: the page's own "last reviewed/updated" date if it shows one (YYYY-MM-DD), otherwise `null`.
- Plain text only (no HTML or Markdown) in every text field.
- Check the file is valid JSON: `python3 -c "import json;json.load(open('content/library/asylum.json'))"`.

## Bill explanation file format: `content/bills/watchlist.json`

A list of bills NewsLens follows. **Status, dates, sponsors, and actions are never written here.** NewsLens downloads them from the official record (GovInfo / Congress.gov). This file holds only the identifiers and the plain-language explanation.

```json
[
  {
    "congress": 119, "type": "s", "number": "5",
    "topics": ["enforcement"],
    "explain": {
      "what":   {"en": "What is this bill trying to do?", "es": "…"},
      "why":    {"en": "Why was it introduced? (attributed: 'The sponsor said…')", "es": "…"},
      "who":    {"en": "Who could be affected?", "es": "…"},
      "change": {"en": "What would change if it became law?", "es": "…"}
    },
    "impacts": {"en": ["…"], "es": ["…"]},
    "explained_from": "CRS summary (Public Law version) on Congress.gov, read 2026-11-12",
    "sources": [{"title": "…", "publisher": "…", "url": "…", "accessed": "2026-11-12"}]
  }
]
```

Allowed `topics`: asylum, daca, visas, green-cards, citizenship, removal, courts, legislation, rights, enforcement, border, work.
