import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/publications', '/molecules', '/quiz', '/404'];

for (const path of pages) {
  test(`no serious or critical accessibility violations on ${path}`, async ({ page }) => {
    const res = await page.goto(path);
    // 404 returns status 404 but still renders content.
    expect(res).toBeTruthy();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === 'serious' || v.impact === 'critical'
    );
    const summary = serious
      .map((v) => `${v.id} (${v.impact}): ${v.nodes.length} node(s)`)
      .join('\n');
    expect(serious, summary).toEqual([]);
  });
}

test('dark mode has no serious or critical violations', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/molecules');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical'
  );
  expect(serious, serious.map((v) => v.id).join(', ')).toEqual([]);
});
