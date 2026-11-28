// Internal link integrity check over the built site. Parses every dist/*.html
// for root-relative href/src targets and fails if any does not resolve to a
// built file (mirroring the clean-URL resolution the host uses). External links
// are checked separately by lychee. Fails the build on any broken internal link.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const dist = resolve(process.cwd(), 'dist');

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(p)));
    else if (entry.name.endsWith('.html')) out.push(p);
  }
  return out;
}

async function exists(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

async function resolves(pathname) {
  const clean = pathname.replace(/\/+$/, '');
  const candidates = [
    join(dist, pathname),
    join(dist, clean + '.html'),
    join(dist, clean, 'index.html'),
    pathname === '/' ? join(dist, 'index.html') : null,
  ].filter(Boolean);
  for (const c of candidates) if (await exists(c)) return true;
  return false;
}

const htmlFiles = await walk(dist);
const broken = [];
const attrRe = /(?:href|src)\s*=\s*"([^"]+)"/gi;

for (const file of htmlFiles) {
  const html = await readFile(file, 'utf8');
  let m;
  while ((m = attrRe.exec(html))) {
    const url = m[1];
    if (!url.startsWith('/')) continue; // only root-relative internal links
    if (url.startsWith('//')) continue; // protocol-relative external
    const pathname = url.split('#')[0].split('?')[0];
    if (!pathname || pathname === '/') continue;
    // Known generated endpoints without a file extension that always exist.
    if (!(await resolves(pathname))) {
      broken.push(`${file.replace(dist, 'dist')} -> ${pathname}`);
    }
  }
}

if (broken.length) {
  console.error(`Broken internal links (${broken.length}):`);
  for (const b of [...new Set(broken)]) console.error('  x ' + b);
  process.exit(1);
}
console.log(`Internal link check passed across ${htmlFiles.length} page(s).`);
