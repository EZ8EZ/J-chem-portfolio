# Contributing & content guide

This repository builds James G. Zhang's research portfolio. The guiding rule:
**every claim and every structure on the site must trace to a source recorded in
`research/VERIFICATION.md`.** Nothing goes live that has not been verified.

## How James updates content

All content lives in typed JSON under `data/` — you do not need to touch any
components. Each file is validated against a zod schema at build time, so a
malformed edit fails the build with a clear message.

### Add or edit a publication

Edit `data/publications.json`. Each entry needs: `title`, the full `authors`
list (mark yourself with `"isSelf": true`, and set `equalContribution` /
`corresponding` where they apply), `selfPosition`, `authorCount`, `journal`,
`journalShort`, `year`, `volume`/`issue`/`pages`, `doi`, `careerStage`
(`pre-college` | `undergrad` | `phd` | `postdoc`), `themes`, `openAccess`, and
any `preprint` / `pmcid` / `data` links.

Then record why it is yours in `research/VERIFICATION.md` (ORCID, affiliation, or
advisor-list match). Run `npm run validate:data`.

### Add a molecule

1. Find the compound on PubChem and copy its **CID** and **canonical SMILES**.
2. Add an entry to `data/molecules.json` with the SMILES, the `source`
   (`{ "db": "PubChem", "cid": <id>, "url": ... }`), `role`, `description`, and
   the `papers`/`themes` it belongs to. Put the formula from PubChem in
   `formula` — the build recomputes it from the SMILES and **fails if they
   disagree**, so you never hand-draw or mistype a structure.
3. Run `npm run render:review` to regenerate `research/STRUCTURES_REVIEW.md` and
   check the drawing.

Never draw a structure from memory. Every SMILES must cite its source.

### Other content

- `data/themes.json` — research themes (question / approach / result / papers).
- `data/experience.json` — the career timeline.
- `data/skills.json` — techniques, each with the publications that evidence it.
- `data/awards.json` — awards and patents.
- `data/profile.json` — name, hero text, links, and the CV / email / headshot
  slots (leave `null` until provided).

## House rules

- **No em dashes** in site copy.
- Write for chemists at James's level and above; precise, no hype words.
- Citation counts come from OpenAlex at build time and are labeled with a date.
  Refresh them with `npm run sync:citations`.
- `npm run sync:pubs` lists new works from ORCID/OpenAlex into
  `research/SYNC_REVIEW.md`. It never auto-publishes — verify each first.

## Local development

```bash
nvm use                 # Node from .nvmrc
npm ci
npm run dev             # renders structures, then starts the dev server
```

## Before opening a PR

```bash
npm run format          # Prettier
npm run lint            # ESLint
npm run build           # renders structures + formula gate + static build
npm run check           # astro check (TypeScript)
npm run validate:data   # zod + RDKit + referential integrity
npm run check:links     # internal link integrity
npm run test:e2e        # Playwright (needs a build + Chromium)
```

CI runs all of the above plus axe accessibility, Lighthouse budgets, external
link checking, and HTML validation on every pull request.

## Going live

The site ships with `SITE.indexable = false` in `src/site.config.mjs`
(noindex + disallow-all robots). Only flip it to `true` after the pre-launch
checklist in `README.md` is signed off.
