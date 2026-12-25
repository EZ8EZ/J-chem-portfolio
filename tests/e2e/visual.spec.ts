import { test, expect } from '@playwright/test';

// Visual regression snapshots for the key pages. Desktop project only, to keep
// baselines stable (long mobile full-page shots are flaky). Citation counts and
// structures are static at build time, so the pages render deterministically.
const pages = [
  { path: '/', name: 'home' },
  { path: '/publications', name: 'publications' },
  { path: '/molecules', name: 'molecules' },
  { path: '/quiz', name: 'quiz' },
];

for (const p of pages) {
  test(`visual: ${p.name}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'baselines captured on desktop only');
    await page.goto(p.path, { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    // 3D viewers (WebGL) are not pixel-deterministic; mask them.
    await expect(page).toHaveScreenshot(`${p.name}.png`, {
      fullPage: true,
      mask: [page.locator('[data-viewer3d]')],
    });
  });
}
