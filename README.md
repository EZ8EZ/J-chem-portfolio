# James G. Zhang — research portfolio

[![CI](https://github.com/ez8ez/j-chem-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/ez8ez/j-chem-portfolio/actions/workflows/ci.yml)
[![CodeQL](https://github.com/ez8ez/j-chem-portfolio/actions/workflows/codeql.yml/badge.svg)](https://github.com/ez8ez/j-chem-portfolio/actions/workflows/codeql.yml)
[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)

A static research portfolio for **Dr. James G. Zhang**, a chemist working on the
directed evolution of nonheme iron and metal-substituted enzymes for
new-to-nature, enantioselective bond formation. The site is a **map into his
papers**: an original summary and original, data-driven structure drawings for
each piece of work, then links out to the sources.

Audience: chemists at his level and above (PIs, search committees, collaborators,
industry R&D), so the writing is at the level of a research statement.

## What makes this trustworthy

"James Zhang" is a very common author name, so the project is built around
verification:

- **`research/VERIFICATION.md`** records the identity anchor (his confirmed
  ORCID) and, for every candidate work, the evidence behind its Confirmed /
  Excluded / Uncertain classification. Nothing appears on the site that is not
  traceable here.
- **Structures are never drawn from memory.** Every molecule in
  `data/molecules.json` cites a PubChem CID and SMILES; the build renders the 2D
  structure with RDKit and **fails if the computed formula disagrees with the
  stored one**. `research/STRUCTURES_REVIEW.md` is a one-page visual sheet of
  every structure for review.
- **Citation counts** are pulled from OpenAlex at build time and labeled with the
  fetch date. New works are surfaced for review by `npm run sync:pubs`, never
  auto-published.

## Stack

- **Astro + TypeScript**, fully static output.
- Content and data in typed JSON under `data/`, validated with **zod** at build
  time (so James can edit content without touching components).
- **RDKit.js** (WASM) renders theme-aware 2D SVG structures and computes formula
  and exact mass at build time.
- **3Dmol.js** (self-hosted, lazy-loaded on interaction) shows 3D views from
  PubChem conformers. It never auto-rotates (honoring `prefers-reduced-motion`)
  and degrades to the 2D structure without WebGL.
- Self-hosted fonts (Newsreader, Inter, IBM Plex Mono via Fontsource).

### Design

The visual direction is **"Supporting Information / journal page"**: journal-style
section heads, SI-style figure captions under every structure, real chemical
structures as the core visual language, and the career timeline drawn as a
**reaction scheme** (institutions as reagents, advisors and years as conditions).
Two alternatives were considered and set aside: a lab-notebook/monospace
treatment, and a molecular-orbital minimalist treatment. Light and dark mode,
WCAG 2.2 AA, keyboard navigable, no layout shift.

## Local development

```bash
nvm use            # Node from .nvmrc (v22)
npm ci
npm run dev        # renders structures, then starts the dev server
npm run build      # production build (static output in dist/)
npm run preview    # serve the build locally (scripts/serve.mjs)
```

Editing content: see **[CONTRIBUTING.md](CONTRIBUTING.md)** for the "how James
updates content" guide.

### Useful scripts

| Script                   | What it does                                                 |
| ------------------------ | ------------------------------------------------------------ |
| `npm run render:review`  | Re-render structures and `research/STRUCTURES_REVIEW.md`     |
| `npm run validate:data`  | zod + RDKit formula + referential-integrity checks           |
| `npm run check:links`    | internal link integrity over the built site                  |
| `npm run sync:citations` | refresh citation counts from OpenAlex                        |
| `npm run sync:pubs`      | list new works from ORCID/OpenAlex into a review file        |
| `npm run test:e2e`       | Playwright (mobile + desktop): nav, filters, 3D, axe, visual |

## Quality gates (CI, on every PR)

Prettier · ESLint · `astro check` · zod + RDKit data validation · Playwright
(mobile + desktop, with axe-core accessibility and visual snapshots) · Lighthouse
CI budgets (Performance / Accessibility / Best Practices / SEO all ≥ 95 on
mobile) · internal link check · lychee external link check · HTML validation ·
CodeQL · Dependabot. A weekly workflow refreshes citations and opens a PR if
anything changed (never pushing to main).

## Deploy (Vercel)

The repo includes `vercel.json` with security headers (a tight CSP allowing only
self + PubChem for 3D, HSTS, Referrer-Policy, Permissions-Policy), clean URLs,
and long-cache headers for static assets.

To connect it:

1. Go to **vercel.com → Add New… → Project**, and **Import** the
   `ez8ez/j-chem-portfolio` GitHub repo.
2. Framework preset is detected as **Astro**. Leave Build Command
   (`npm run build`) and Output Directory (`dist`) as detected.
3. Click **Deploy**. Vercel will build preview deployments for every pull request
   automatically.
4. **Custom domain:** Project → **Settings → Domains → Add**, enter the domain,
   and add the DNS records Vercel shows at your registrar. Then set `url` in
   `src/site.config.mjs` to that domain and commit.

The site stays **private (noindex)** until launch — see below.

## Pre-launch checklist (before removing noindex)

The site ships with `SITE.indexable = false` (noindex meta on every page +
disallow-all `robots.txt`). James should confirm all of the following, then set
`indexable: true` in `src/site.config.mjs`:

- [ ] **Open questions** in `research/VERIFICATION.md` (J1–J7) are resolved,
      especially: the 2012 USF paper is genuinely his; the Princeton/Mo Lab start
      date; the PhD start year (2018 vs 2020); whether the dissertation is
      deposited.
- [ ] **Every structure** in `research/STRUCTURES_REVIEW.md` is approved.
- [ ] Display name, hero statement, and research summaries read correctly.
- [ ] Assets added if available: CV PDF, headshot, public contact email, custom
      domain (all currently `null` in `data/profile.json`).
- [ ] Set the production `url` in `src/site.config.mjs`.
- [ ] Flip `indexable` to `true` and confirm `robots.txt` and the sitemap look
      right on the preview deploy.

## License

Code: **MIT** (see [LICENSE](LICENSE)). Site content (text, research summaries,
original structure drawings and schemes): **All rights reserved** by James G.
Zhang. No CCDC CIF files are hosted here, per CCDC redistribution terms.
