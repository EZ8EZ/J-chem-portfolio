import { test, expect } from '@playwright/test';

const pages = ['/', '/publications', '/molecules'];

for (const path of pages) {
  test(`no console errors on ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(errors, errors.join('\n')).toHaveLength(0);
  });
}
