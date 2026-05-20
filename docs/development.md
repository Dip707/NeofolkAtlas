# Development Guide

This repository is a static GitHub Pages site. It has no package manager, build step, or checked-in test runner.

## Local Server

Run from the repository root:

```bash
python3 -m http.server 8000
```

Open:

```text
http://localhost:8000/
```

## Quality Checks

After the quality tools are added, run:

```bash
node tools/check-all.mjs
```

Individual checks:

```bash
node tools/check-js.mjs
node tools/check-json.mjs
node tools/check-secrets.mjs
node tools/check-local-refs.mjs
node tools/check-public-chrome.mjs
```

## Visual-Drift Rule

Quality work must not change website appearance unless a visual change is explicitly requested. Before editing public HTML, CSS, image references, or runtime JavaScript, serve the site locally and inspect representative pages:

- `index.html`
- `approach.html`
- `current-work.html`
- `pledge-admin.html`
- `library.html`
- `Nonsense/index.html`
- `Nonsense/autoedu.html`
- `quotes.html`
- `iNHET_Masterplan.html`

Record console errors before and after the change. If appearance changes, split that work into a separate visual change.
Use `docs/visual-baseline.md` as the checklist for recording page-by-page console and appearance notes.

## Repository Constraints

- Keep the project static and dependency-free.
- Use root `panchmela.css`, `panchmela-pages.css`, and `panchmela.js` for the public Panchmahala/iNHET pages.
- Use root `app.js` and `internal-styles.css` for the Neofolk Atlas prototype unless a later path-repair plan changes references deliberately.
- Do not rename, recompress, or move large PDFs and image assets during quality work.
- Do not commit private keys or service-role credentials.
