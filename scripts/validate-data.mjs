// Data validation gate (runs in CI and locally via `npm run validate:data`).
//
// On top of the zod schema parsing the site does at build, this script enforces
// the cross-file and chemistry invariants the brief requires:
//   - no duplicate ids; every publication has a DOI; every molecule cites a
//     source (PubChem CID) and a SMILES,
//   - every SMILES parses and sanitizes in RDKit and its computed formula
//     matches the stored formula,
//   - referential integrity between molecules/themes/skills/citations and the
//     publication list,
//   - author bookkeeping (exactly one self author; selfPosition within range).
//
// Exits non-zero on any failure.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { loadRDKit, parseMol, molFormula } from './lib/rdkit.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));

const publications = read('data/publications.json');
const molecules = read('data/molecules.json');
const themes = read('data/themes.json');
const skills = read('data/skills.json');
const awards = read('data/awards.json');
const citations = read('data/citations.json');
const enzymes = read('data/enzymes.json');

const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

function assertUnique(items, label) {
  const seen = new Set();
  for (const it of items) {
    if (seen.has(it.id)) err(`Duplicate ${label} id: ${it.id}`);
    seen.add(it.id);
  }
  return seen;
}

const pubIds = assertUnique(publications, 'publication');
assertUnique(molecules, 'molecule');
const themeIds = assertUnique(themes, 'theme');

// Duplicate DOIs
const doiSeen = new Set();
for (const p of publications) {
  if (!p.doi || p.doi.length < 3) err(`Publication ${p.id} missing DOI`);
  if (doiSeen.has(p.doi)) err(`Duplicate DOI: ${p.doi}`);
  doiSeen.add(p.doi);

  const selfs = p.authors.filter((a) => a.isSelf);
  if (selfs.length !== 1)
    err(`Publication ${p.id} must have exactly one self author (has ${selfs.length})`);
  if (p.selfPosition < 1 || p.selfPosition > p.authorCount)
    err(`Publication ${p.id} selfPosition ${p.selfPosition} out of range 1..${p.authorCount}`);
  if (p.authorCount !== p.authors.length)
    warn(`Publication ${p.id} authorCount ${p.authorCount} != listed authors ${p.authors.length}`);
  for (const t of p.themes)
    if (!themeIds.has(t)) err(`Publication ${p.id} references unknown theme ${t}`);
}

// Themes -> publications
for (const t of themes) {
  for (const pid of t.papers)
    if (!pubIds.has(pid)) err(`Theme ${t.id} references unknown publication ${pid}`);
}

// Skills evidence -> publications
for (const g of skills.groups) {
  for (const s of g.skills) {
    for (const pid of s.evidence)
      if (!pubIds.has(pid)) err(`Skill "${s.name}" references unknown publication ${pid}`);
  }
}

// Awards/patents sanity
for (const a of awards.awards) if (!a.evidence) err(`Award ${a.id} missing evidence`);

// Citations keys should correspond to real DOIs
for (const doi of Object.keys(citations.counts)) {
  if (!doiSeen.has(doi)) warn(`citations.json has a count for DOI not in publications: ${doi}`);
}

// Enzymes: PDB id present, papers resolve
assertUnique(enzymes, 'enzyme');
for (const e of enzymes) {
  if (!e.pdbId || !/^[0-9][A-Za-z0-9]{3}$/.test(e.pdbId))
    err(`Enzyme ${e.id} has an invalid PDB id: ${e.pdbId}`);
  for (const pid of e.papers)
    if (!pubIds.has(pid)) err(`Enzyme ${e.id} references unknown publication ${pid}`);
}

// Molecules: source + SMILES + RDKit formula check + cross-refs
const RDKit = await loadRDKit();
for (const m of molecules) {
  if (!m.smiles) err(`Molecule ${m.id} missing SMILES`);
  if (!m.source || !m.source.cid || !m.source.url)
    err(`Molecule ${m.id} missing source (PubChem CID/url)`);
  for (const pid of m.papers)
    if (!pubIds.has(pid)) err(`Molecule ${m.id} references unknown publication ${pid}`);
  for (const t of m.themes)
    if (!themeIds.has(t)) err(`Molecule ${m.id} references unknown theme ${t}`);
  try {
    const mol = parseMol(RDKit, m.smiles);
    const f = molFormula(mol);
    if (f !== m.formula) err(`Molecule ${m.id}: computed formula ${f} != stored ${m.formula}`);
    mol.delete();
  } catch (e) {
    err(`Molecule ${m.id}: ${e.message}`);
  }
}

// Report
if (warnings.length) {
  console.warn(`\n${warnings.length} warning(s):`);
  for (const w of warnings) console.warn('  ! ' + w);
}
if (errors.length) {
  console.error(`\n${errors.length} error(s):`);
  for (const e of errors) console.error('  x ' + e);
  console.error('\nData validation FAILED.');
  process.exit(1);
}
console.log(
  `Data validation passed: ${publications.length} publications, ${molecules.length} molecules, ${themes.length} themes.`
);
