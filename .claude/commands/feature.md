---
description: Build a feature strictly under CLAUDE.md (architecture, security, coding standards, tests, docs)
argument-hint: <what you want built>
---

Build this feature in `tnsf`, following `CLAUDE.md` strictly and the workflow in `.claude/agents/feature-developer.md`:

$ARGUMENTS

Steps you must follow:

1. Read `CLAUDE.md` (including the standing requirements) and one existing example of the same kind of feature before writing code.
2. Reply with a numbered checklist of the behaviours you will deliver (permissions, inputs, empty and error states).
3. Place every file where the "Where code goes" table says. No new layers, nothing in `repositories/`.
4. Implement model, service, routes, UI and README together. Tests are not written, updated or run unless the user asks (user's instruction).
5. Run `npm run typecheck` and `npm run build` (no tests unless asked); for UI, look at it in a browser at
   desktop and phone width.
6. Run the `architecture-reviewer` agent on the result and fix every **Must fix** item.
7. Finish with a plain report: what was built, endpoints and permissions, what was verified and how, what is not done.

Do not bring back anything from the removed portal (`tnsf_webapi`, `tnsf_webapp`). Do not read or change `.env`. Do not weaken tests to make them pass.
