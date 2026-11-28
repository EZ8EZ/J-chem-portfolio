// Minimal static file server for the built site (dist/), used by the Playwright
// webServer and for local preview. Foreground process (unlike `astro preview`,
// which daemonizes), clean URLs, and a 404.html fallback with a 404 status.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, join } from 'node:path';

const root = resolve(process.cwd(), 'dist');
const port = Number(process.env.PORT || 4321);

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
};

async function tryFiles(pathname) {
  const candidates = [];
  const clean = pathname.replace(/\/+$/, '');
  if (pathname.endsWith('/')) candidates.push(join(root, pathname, 'index.html'));
  candidates.push(join(root, pathname));
  candidates.push(join(root, clean + '.html'));
  candidates.push(join(root, clean, 'index.html'));
  if (pathname === '/') candidates.push(join(root, 'index.html'));
  for (const c of candidates) {
    try {
      const s = await stat(c);
      if (s.isFile()) return c;
    } catch {
      /* next */
    }
  }
  return null;
}

createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const file = await tryFiles(decodeURIComponent(url.pathname));
  if (file) {
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
    return;
  }
  try {
    const body = await readFile(join(root, '404.html'));
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
}).listen(port, () => console.log(`serving dist/ at http://localhost:${port}`));
