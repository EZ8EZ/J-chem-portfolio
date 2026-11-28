// Pulls the current works list for James's ORCID from OpenAlex and reports any
// DOIs that are NOT already in data/publications.json. It writes a review file
// and never edits publications.json: new items must pass the Phase 1
// verification rules (see research/VERIFICATION.md) and be added by hand with
// their evidence. It also refreshes citation counts by delegating to
// fetch-citations.
//
// Usage: npm run sync:pubs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pubs = JSON.parse(readFileSync(resolve(root, 'data/publications.json'), 'utf8'));
const profile = JSON.parse(readFileSync(resolve(root, 'data/profile.json'), 'utf8'));

const known = new Set(pubs.map((p) => p.doi.toLowerCase()));
const knownPreprints = new Set(
  pubs.flatMap((p) => (p.preprint ? [p.preprint.doi.toLowerCase()] : []))
);

const authorId = profile.openAlexId;
const url = `https://api.openalex.org/works?filter=author.id:${authorId}&per_page=200&select=doi,title,publication_year,type,primary_location`;

const res = await fetch(url, { headers: { Accept: 'application/json' } });
if (!res.ok) {
  console.error(`OpenAlex request failed: HTTP ${res.status}`);
  process.exit(1);
}
const data = await res.json();

const incoming = [];
for (const w of data.results || []) {
  if (!w.doi) continue;
  const doi = w.doi.replace(/^https?:\/\/doi\.org\//, '').toLowerCase();
  if (known.has(doi) || knownPreprints.has(doi)) continue;
  incoming.push({
    doi,
    title: w.title,
    year: w.publication_year,
    type: w.type,
    venue: w.primary_location?.source?.display_name ?? null,
  });
}

const date = new Date().toISOString().slice(0, 10);
let md = `# Sync review — candidate new works

Generated ${date} by \`npm run sync:pubs\` from OpenAlex author ${authorId}.

These DOIs are attached to James's OpenAlex profile but are **not yet** in
\`data/publications.json\`. OpenAlex auto-merges by name and can attach the wrong
"James Zhang", so each item must pass the Phase 1 verification rules in
\`research/VERIFICATION.md\` before being added by hand. This script never edits
the publication list.

`;

// Escape a value for a Markdown table cell: backslashes first (so the escapes
// we add are not themselves re-escaped), then pipes and newlines.
const cell = (v) =>
  String(v ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/\|/g, '\\|')
    .replace(/\r?\n/g, ' ');

if (incoming.length === 0) {
  md += 'No new candidate works. The publication list is in sync with OpenAlex.\n';
} else {
  md += `| DOI | Year | Type | Venue | Title |\n|-----|------|------|-------|-------|\n`;
  for (const it of incoming) {
    md += `| ${cell(it.doi)} | ${cell(it.year)} | ${cell(it.type)} | ${cell(it.venue)} | ${cell(it.title)} |\n`;
  }
  md += `\n**Action:** verify each against ORCID/affiliation/advisor lists, then add confirmed items to data/publications.json with evidence recorded in VERIFICATION.md.\n`;
}

const outPath = resolve(root, 'research/SYNC_REVIEW.md');
writeFileSync(outPath, md, 'utf8');
console.log(
  incoming.length === 0
    ? 'sync:pubs — no new candidate works. Wrote research/SYNC_REVIEW.md.'
    : `sync:pubs — ${incoming.length} candidate work(s) need review. See research/SYNC_REVIEW.md.`
);
