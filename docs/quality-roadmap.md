# Quality Roadmap

This roadmap starts after the dependency-free quality harness is merged.

## Stage 1: Guardrails

Status: completed by the guardrail harness commits on this branch.

Outcomes:

- Local development guide exists.
- JavaScript syntax, JSON parse, secret, local reference, and public chrome snapshot checks exist.
- Known missing local references are tracked without changing appearance.
- Public navigation and footer state are snapshotted before shared markup work.
- A visual baseline checklist exists.

## Stage 2: Path Hygiene

Write a separate implementation plan before starting.

Targets:

- Root Neofolk pages that reference missing `styles.css`.
- `Nonsense/` pages that reference missing local `app.js` and `internal-styles.css`.
- Missing image references called out by `tools/check-local-refs.mjs --strict`.

Verification:

- `node tools/check-local-refs.mjs --strict`
- Browser console checks for affected pages.
- Complete or update `docs/visual-baseline.md` and compare affected pages against those notes.

## Stage 3: JavaScript Boundaries

Write a separate implementation plan before starting.

Targets:

- Keep `app.js` as the public entrypoint.
- Move pure data and pure helpers into native ES modules.
- Preserve existing `window.*` APIs during migration.
- Preserve existing localStorage keys.

Verification:

- `node tools/check-js.mjs`
- Browser console checks for Neofolk pages.
- Manual checks for auth fallback, navigation, language selection, dashboards, and AutoEdu flows.

## Stage 4: Standalone Page Cleanup

Write a separate implementation plan before starting.

Targets:

- `quotes.html`
- `pledge-admin.html`
- `iNHET_Masterplan.html`

Verification:

- `node tools/check-js.mjs`
- Browser console checks.
- No visual drift unless explicitly approved.

## Stage 5: Public Chrome Maintenance

Write a separate implementation plan before starting.

Targets:

- Root public pages that duplicate navigation and footer markup.
- Shared link and label consistency.

Verification:

- `node tools/check-public-chrome.mjs`
- Full public page smoke check.
