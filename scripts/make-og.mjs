// Generates the social/OG image and PNG icons with the preinstalled Chromium.
// Output is committed to public/. Re-run with `node scripts/make-og.mjs` if the
// name/brand changes.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pub = resolve(root, 'public');
mkdirSync(pub, { recursive: true });

const ACCENT = '#0f6b62';
const PAPER = '#0e0f12';

const og = `<!doctype html><html><head><meta charset="utf-8"/>
<style>
  @font-face { font-family:'NR'; src: local('Georgia'); }
  * { margin:0; box-sizing:border-box; }
  body { width:1200px; height:630px; background:
      radial-gradient(1200px 600px at 80% -10%, #14312e, ${PAPER} 60%); color:#e9e8e4;
      font-family: Georgia, 'Times New Roman', serif; position:relative; overflow:hidden; }
  .pad { padding:84px 90px; height:100%; display:flex; flex-direction:column; justify-content:space-between; }
  .eyebrow { font-family: ui-monospace, monospace; letter-spacing:0.22em; text-transform:uppercase;
    font-size:21px; color:#5bc8bd; }
  h1 { font-size:92px; line-height:1.02; letter-spacing:-0.02em; margin-top:20px; }
  .tag { font-size:33px; line-height:1.3; color:#c5c6ca; max-width:900px; margin-top:26px; font-family: Georgia, serif;}
  .foot { font-family: ui-monospace, monospace; font-size:20px; color:#969aa3; letter-spacing:0.04em; }
  .hex { position:absolute; right:-80px; bottom:-120px; opacity:0.5; }
</style></head>
<body>
  <svg class="hex" width="520" height="520" viewBox="0 0 100 100" fill="none" stroke="${ACCENT}" stroke-width="1.1">
    <polygon points="50,8 86,29 86,71 50,92 14,71 14,29"/>
    <polygon points="50,24 72,37 72,63 50,76 28,63 28,37"/>
    <line x1="50" y1="92" x2="50" y2="99"/>
  </svg>
  <div class="pad">
    <div class="eyebrow">Biocatalysis · Enzyme engineering</div>
    <div>
      <h1>James G. Zhang</h1>
      <div class="tag">Reprogramming nonheme iron enzymes to catalyze reactions that have no counterpart in nature.</div>
    </div>
    <div class="foot">Chemist · University of Florida → Johns Hopkins → Princeton</div>
  </div>
</body></html>`;

const icon = (size) => `<!doctype html><html><head><meta charset="utf-8"/>
<style>*{margin:0}body{width:${size}px;height:${size}px}</style></head><body>
<svg width="${size}" height="${size}" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <rect width="32" height="32" rx="7" fill="${ACCENT}"/>
  <g fill="none" stroke="#faf9f6" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
    <polygon points="16,6 23,10 23,18 16,22 9,18 9,10"/>
    <line x1="16" y1="22" x2="16" y2="27"/>
    <circle cx="16" cy="27" r="1.6" fill="#faf9f6" stroke="none"/>
  </g>
</svg></body></html>`;

const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--no-sandbox', '--headless=new'],
});

async function shoot(html, w, h, out) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.screenshot({ path: resolve(pub, out), clip: { x: 0, y: 0, width: w, height: h } });
  await ctx.close();
  console.log('wrote public/' + out);
}

await shoot(og, 1200, 630, 'og-image.png');
await shoot(icon(180), 180, 180, 'apple-touch-icon.png');
await shoot(icon(192), 192, 192, 'icon-192.png');
await shoot(icon(512), 512, 512, 'icon-512.png');
await shoot(icon(32), 32, 32, 'favicon-32.png');

await browser.close();
console.log('OG + icons generated.');
