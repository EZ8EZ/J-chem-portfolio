// Shared build-time RDKit helpers (Node, WASM MinimalLib).
// Loads RDKit once, renders theme-aware SVGs, and computes molecular formula
// (Hill system, salt/charge aware) and monoisotopic exact mass directly from
// the structure. Used by both the structure renderer and the data validator so
// the CI accuracy gate and the site render share one source of truth.
import initRDKitModule from '@rdkit/rdkit/dist/RDKit_minimal.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

let rdkitPromise = null;

/** Initialize (and cache) the RDKit WASM module. */
export function loadRDKit() {
  if (!rdkitPromise) {
    const wasmBinary = readFileSync(require.resolve('@rdkit/rdkit/dist/RDKit_minimal.wasm'));
    rdkitPromise = initRDKitModule({ wasmBinary });
  }
  return rdkitPromise;
}

/**
 * Parse SMILES into a JSMol, throwing if invalid. Caller must call .delete().
 */
export function parseMol(RDKit, smiles) {
  const mol = RDKit.get_mol(smiles);
  if (!mol || !mol.is_valid()) {
    if (mol) mol.delete();
    throw new Error(`RDKit could not parse/sanitize SMILES: ${smiles}`);
  }
  return mol;
}

/**
 * Molecular formula in Hill order, computed by adding explicit hydrogens and
 * counting every atom (so it reproduces the true molecular formula for charged
 * species and salts, where InChI's formula layer would normalize them away).
 */
export function molFormula(mol) {
  const molblock = mol.add_hs(); // returns a V2000 molblock string with explicit H
  const lines = molblock.split('\n');
  const counts = lines[3];
  const nAtoms = parseInt(counts.slice(0, 3), 10);
  const el = Object.create(null);
  for (let i = 4; i < 4 + nAtoms; i++) {
    const sym = lines[i].slice(31, 34).trim();
    if (!sym) continue;
    el[sym] = (el[sym] || 0) + 1;
  }
  return hill(el);
}

function hill(el) {
  const parts = [];
  const push = (sym) => {
    if (el[sym]) {
      parts.push(sym + (el[sym] > 1 ? el[sym] : ''));
      delete el[sym];
    }
  };
  push('C');
  push('H');
  for (const sym of Object.keys(el).sort()) {
    parts.push(sym + (el[sym] > 1 ? el[sym] : ''));
  }
  return parts.join('');
}

/** Monoisotopic exact mass, rounded to 4 decimals. */
export function exactMass(mol) {
  const d = JSON.parse(mol.get_descriptors());
  return Math.round(d.exactmw * 1e4) / 1e4;
}

/**
 * Render a clean, label-correct SVG for one molecule at a given size.
 * Background is transparent; heteroatom colors are kept (N/O/F/I read on both
 * themes) while carbon/bond ink is set per theme via the `ink` color so the
 * structure is crisp in light and dark mode without raster filters.
 */
export function renderSVG(mol, { width = 320, height = 220, ink = '#111111' } = {}) {
  const rgb = hexToRgb01(ink);
  const details = JSON.stringify({
    width,
    height,
    backgroundColour: [0, 0, 0, 0],
    // Recolor carbon and default bond ink; heteroatoms keep RDKit defaults.
    atomColourPalette: { 6: rgb, '-1': rgb },
    bondLineWidth: 1.2,
    minFontSize: 13,
    maxFontSize: 20,
    padding: 0.08,
  });
  mol.set_new_coords(true);
  let svg = mol.get_svg_with_highlights(details);
  // RDKit emits a fixed-size <svg ...>; make it scale to its container and drop
  // attributes that are noise in inline HTML (xml prolog, obsolete version/
  // baseProfile, unused rdkit namespace).
  svg = svg
    .replace(/<\?xml[^>]*\?>\s*/i, '')
    .replace(/<!DOCTYPE[^>]*>\s*/i, '')
    .replace(/\s+version=['"][^'"]*['"]/i, '')
    .replace(/\s+baseProfile=['"][^'"]*['"]/i, '')
    .replace(/\s+xmlns:rdkit=['"][^'"]*['"]/i, '')
    .replace(
      /<svg([^>]*?)width=['"][^'"]*['"]([^>]*?)height=['"][^'"]*['"]/i,
      `<svg$1$2 preserveAspectRatio="xMidYMid meet"`
    );
  if (!/viewBox=/.test(svg)) {
    svg = svg.replace(/<svg/i, `<svg viewBox="0 0 ${width} ${height}"`);
  }
  // Strip any opaque background rect RDKit may add.
  svg = svg.replace(/<rect[^>]*class=['"]bg['"][^>]*\/>/gi, '');
  return svg;
}

function hexToRgb01(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h,
    16
  );
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
