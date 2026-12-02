# NewsLens: instructions for Claude

Start each session by reading `PROJECT_STATUS.md` (not the whole codebase or past conversations).

## Resource efficiency
- Do not launch subagents unless explicitly necessary; never use several agents for work one agent can do.
- Do not re-read the whole codebase. Read only the files and sections the current task needs; use targeted searches (grep) instead of loading large files (`static/app.js`, `static/style.css`, `static/i18n/*.json`).
- Do not re-read completed translation files. Use `tools/content_translation.py status|verify` and `tools/i18n_todo.py status` for progress.
- Change only the necessary parts of files. Do not rebuild features that already work.
- Avoid unnecessary browser testing and repeated screenshots. Run targeted tests (`pytest tests/<file> -k <name>`) before the full suite.
- Avoid new dependencies and large downloads. Do not create redundant backups or duplicate translation files.
- Never delete existing work without the user's permission.
- Keep responses and summaries concise. Work on one feature at a time. Preserve all completed work.
- Update `PROJECT_STATUS.md` after each major task.

## Permanent requirements
- Anonymous access, no accounts. No collection of personal immigration information (everything personal stays in the browser).
- No advertising, analytics, or tracking. No paid APIs or subscriptions needed to run the app.
- Elementary-level language by default (Simple level). 12 languages: en, zh, hi, es, ar, fr, bn, pt, id, ur, ru, de (ar/ur right-to-left).
- Immigration process tracking; verified news and delay explanations (never present general news as the cause of a personal delay).
- Explain It Simply search. Navy (#203A5B), ivory (#F8F5EE), muted gold (#C5A878) design. Mobile and desktop.
- Accurate information with official sources; keep all accuracy and legal warnings.

## Project rules
- Run: `.venv/bin/python app.py` (offline: `NEWSLENS_OFFLINE=1`). Tests: `.venv/bin/python -m pytest -q`.
- Never push or deploy without the user's go-ahead; never handle GitHub tokens.
- Do not change content JSON, legal text, or data unless asked.
