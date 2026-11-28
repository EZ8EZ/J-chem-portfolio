// Refreshes data/citations.json with citation counts from OpenAlex, keyed by
// DOI. Run manually (`npm run sync:citations`) or by the weekly workflow. It
// never invents counts: a DOI OpenAlex cannot resolve keeps its previous value
// and is reported. No personal data is sent to OpenAlex (no mailto).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pubs = JSON.parse(readFileSync(resolve(root, 'data/publications.json'), 'utf8'));
const citePath = resolve(root, 'data/citations.json');
const current = JSON.parse(readFileSync(citePath, 'utf8'));

const counts = { ...current.counts };
const misses = [];

for (const p of pubs) {
  const url = `https://api.openalex.org/works/doi:${encodeURIComponent(p.doi)}?select=cited_by_count`;
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (typeof data.cited_by_count === 'number') {
      counts[p.doi] = data.cited_by_count;
    } else {
      misses.push(`${p.doi} (no cited_by_count)`);
    }
  } catch (e) {
    misses.push(`${p.doi} (${e.message})`);
  }
  await new Promise((r) => setTimeout(r, 150));
}

const out = {
  ...current,
  source: 'OpenAlex',
  fetchedAt: new Date().toISOString().slice(0, 10),
  counts,
};
writeFileSync(citePath, JSON.stringify(out, null, 2) + '\n', 'utf8');
console.log(`Updated ${Object.keys(counts).length} citation counts (fetchedAt ${out.fetchedAt}).`);
if (misses.length) {
  console.warn('Kept previous value for:');
  for (const m of misses) console.warn('  - ' + m);
}
