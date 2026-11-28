// Build-time structure renderer (runs in `prebuild`).
//
// Reads data/molecules.json, and for every molecule:
//   - parses and sanitizes the SMILES in RDKit (fails the build if invalid),
//   - computes the molecular formula and asserts it matches the stored formula
//     (this is the accuracy gate: a hand-typed formula that disagrees with the
//      structure stops the build),
//   - computes the monoisotopic exact mass from the structure,
//   - renders crisp, theme-aware light and dark SVGs.
//
// Outputs:
//   - src/generated/structures/<id>.light.svg and <id>.dark.svg
//   - src/generated/molecules.json (enriched metadata consumed by the site)
//
// With --review it also writes research/STRUCTURES_REVIEW.md: a one-page visual
// sheet of every rendered structure plus the list of structures deliberately
// held out of the build pending James's review.

import { mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { loadRDKit, parseMol, molFormula, exactMass, renderSVG } from './lib/rdkit.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const writeReview = process.argv.includes('--review');

const INK_LIGHT = '#14161b';
const INK_DARK = '#e8e8ea';

const molecules = JSON.parse(readFileSync(resolve(root, 'data/molecules.json'), 'utf8'));

const outDir = resolve(root, 'src/generated');
const svgDir = resolve(outDir, 'structures');
rmSync(svgDir, { recursive: true, force: true });
mkdirSync(svgDir, { recursive: true });

const RDKit = await loadRDKit();

const enriched = [];
const problems = [];

for (const mol of molecules) {
  let m;
  try {
    m = parseMol(RDKit, mol.smiles);
  } catch (err) {
    problems.push(`${mol.id}: ${err.message}`);
    continue;
  }
  const formula = molFormula(m);
  if (formula !== mol.formula) {
    problems.push(
      `${mol.id}: stored formula ${mol.formula} does not match structure-derived ${formula}`
    );
  }
  const mass = exactMass(m);
  const light = renderSVG(m, { ink: INK_LIGHT });
  const dark = renderSVG(m, { ink: INK_DARK });
  m.delete();

  writeFileSync(resolve(svgDir, `${mol.id}.light.svg`), light, 'utf8');
  writeFileSync(resolve(svgDir, `${mol.id}.dark.svg`), dark, 'utf8');

  const altText = `Chemical structure of ${mol.name} (${mol.formula})`;
  enriched.push({
    ...mol,
    exactMass: mass,
    altText,
    svg: {
      light: `structures/${mol.id}.light.svg`,
      dark: `structures/${mol.id}.dark.svg`,
    },
  });
}

if (problems.length) {
  console.error('\nStructure accuracy check FAILED:');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}

writeFileSync(resolve(outDir, 'molecules.json'), JSON.stringify(enriched, null, 2) + '\n', 'utf8');
console.log(
  `Rendered ${enriched.length} structures -> src/generated/structures/ (formula check passed).`
);

if (writeReview) {
  writeReviewSheet(enriched);
}

function writeReviewSheet(items) {
  const date = new Date().toISOString().slice(0, 10);
  let md = `# Structure review sheet — James G. Zhang portfolio

Generated ${date} by \`npm run render:review\`. Every 2D structure on the site is drawn from a
cited SMILES (never from memory) and is shown below with its source so James can check them all in
one sitting. Formula and exact mass are computed by RDKit from the SMILES at build time; the build
fails if a computed formula disagrees with the stored one.

Approve or correct each structure. Anything that should change goes back into
\`data/molecules.json\` with its source.

## Rendered structures (in the build)

`;
  for (const it of items) {
    const svg = readFileSync(resolve(svgDir, `${it.id}.light.svg`), 'utf8');
    md += `### ${it.name}

<div style="max-width:320px;border:1px solid #ddd;border-radius:8px;padding:12px;background:#fff">

${svg}

</div>

- **Role:** ${it.role}
- **SMILES:** \`${it.smiles}\`
- **Formula:** ${it.formula} · **Exact mass:** ${it.exactMass}
- **Source:** ${it.source.db} CID ${it.source.cid} — ${it.source.url}
- **Appears in:** ${it.papers.join(', ')}

`;
  }

  md += `## Held out of the build — needs James's review

These were deliberately **not** drawn, because drawing them from memory would violate the accuracy
gate. They go into the build only once James supplies or approves a cited structure (paper SI SMILES,
a database entry, or coordinates).

- **Novel products** from the biocatalysis papers (CF3-substituted lactones, chiral 2-azidoamines,
  benzylic amine and aryl sulfide products). These are new compounds defined in each paper's
  Supporting Information; include them only from SI SMILES that James confirms.
- **Trianionic ONO pincer ligand / Nb and Ta complexes** (Organometallics 2016). The complex is
  deposited as CCDC 1505067, whose terms do not permit redistributing the CIF, so the site links to
  the CCDC page rather than hosting coordinates. A 2D ligand drawing can be added from an SI SMILES
  if desired.

## Notes

- 3D views use PubChem small-molecule conformers only. No PDB/RCSB structures are credited to this
  James Zhang (see VERIFICATION.md), so no protein structures are shown.
- CCDC CIF files are not hosted (CCDC redistribution terms). The 2016 structure links out to CCDC.
`;

  writeFileSync(resolve(root, 'research/STRUCTURES_REVIEW.md'), md, 'utf8');
  console.log('Wrote research/STRUCTURES_REVIEW.md');
}
