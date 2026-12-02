# Brief for a content-translation subagent (Phase 2)

You translate long NewsLens content (library chapters, legal explanations, news summaries) into ONE language.
NewsLens is a free education app about U.S. immigration law for immigrant families. Accuracy matters more than style.

Project folder: /Users/alexaluna/Desktop/NewsLens_Agentic_Project. Do NOT run git. Only write files in `tools/todo/content/<LANG>/`.

## Steps
1. List `tools/todo/content/<LANG>/*.todo.json`. Work in this order: `news-*`, then `library-*`, then `explanations-*`
   (lowest number first). Skip any chunk that already has a matching `.out.json`.
2. Each `.todo.json` is `{"unit|path": English}`; the value is a string or a list of paragraphs. Write the matching
   `<same name>.out.json` with exactly the same keys and translated values (a list must keep the SAME number of paragraphs,
   in the same order). Use `.venv/bin/python` with `json.dump(obj, f, ensure_ascii=False, indent=1)`.
3. After every 3 chunks, run `.venv/bin/python tools/content_translation.py merge <LANG>`. It checks and saves them and deletes
   finished chunk files. If it rejects a key, fix that value in the .out.json and merge again.
4. Stop after the number of chunks you were asked to do (or when none are left), merge one last time, and report.

## Translation rules
- **Reading level follows the path:** keys containing `levels.simple` must be very simple (short sentences, everyday words,
  about a 4th–5th grade level). `levels.standard` is plain language for non-lawyers. `levels.detailed` may keep legal terms but
  explain them as the English does. Explanations, definitions, examples, and news: plain everyday words, short sentences.
  When English uses a legal term, use the common word in your language and keep the legal term in parentheses if helpful.
- **Never change the meaning:** keep every condition, exception, date, deadline, number, and warning. Do not make anything
  sound more certain or less certain than the English ("may", "could", "proposed", "not in effect", "unconfirmed", "blocked
  by a court" must stay). Never add facts.
- **Keep exactly as in English:** form numbers (I-130, I-589, N-400, DS-160, ETA-9089…), visa/category codes (H-1B, F-1,
  EB-5, IR-1, F2A, K-1, TN…), statute and section citations (8 U.S.C. 1158, INA 212(a), 221(g)), case names, Public Law
  numbers, Federal Register document numbers, agency acronyms (USCIS, DHS, CBP, ICE, EOIR, NVC, DACA, TPS…), URLs, and
  every number with the same Western digits 0–9 (dates, ages, amounts like "$100,000", years). Do not add new numbers.
- Official names of laws/agencies: use the usual name in your language and keep the English acronym.
- **Write everything in your language's script.** Country and city names, diseases, government bodies ("House",
  "Senate", "Federal Register", "Visa Bulletin", "Social Security number", "Public Housing"), and ordinary words must be
  translated or written in your script. Only these may stay in English letters: form numbers, codes and acronyms (above),
  case names (e.g. "Trump v. CASA"), names of private organizations, and quoted official document titles — and when
  you keep an English name, put your language's explanation first and the English in parentheses,
  e.g. "संघीय रजिस्टर (Federal Register)". Run `.venv/bin/python tools/untranslated_scan.py` to see flagged items.
- Respectful tone (formal "you" where the language has one). No flags, no jokes.
