import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const base = process.env.BASE || 'http://localhost:4321';
const outDir = 'screenshots';
mkdirSync(outDir, { recursive: true });

const pages = [
  { path: '/', name: 'home' },
  { path: '/publications', name: 'publications' },
  { path: '/molecules', name: 'molecules' },
];
const widths = [360, 390, 768, 1280, 1440];
const themes = ['light', 'dark'];

const browser = await chromium.launch({
  executablePath: '/opt/pw-browsers/chromium',
  args: ['--no-sandbox', '--headless=new'],
});
for (const theme of themes) {
  for (const w of widths) {
    const ctx = await browser.newContext({
      viewport: { width: w, height: 900 },
      deviceScaleFactor: w <= 400 ? 2 : 1,
      colorScheme: theme,
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    for (const p of pages) {
      await page.goto(base + p.path, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);
      await page.screenshot({ path: `${outDir}/${p.name}-${w}-${theme}.png`, fullPage: true });
    }
    if (errors.length) console.log(`console errors @ ${w} ${theme}:`, errors.slice(0, 5));
    await ctx.close();
  }
}
await browser.close();
console.log('screenshots written to', outDir);
