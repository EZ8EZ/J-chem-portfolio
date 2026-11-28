import { test, expect } from '@playwright/test';

test('enzyme scaffold 3D viewer loads without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  await page.locator('#scaffolds').scrollIntoViewIfNeeded();

  const viewer = page.locator('#aohms [data-viewer3d]');
  // Autoloads on scroll; wait until it finishes one way or the other.
  await expect(async () => {
    const state = await viewer.getAttribute('data-state');
    expect(['ready', 'error']).toContain(state);
  }).toPass({ timeout: 25_000 });

  if ((await viewer.getAttribute('data-state')) === 'ready') {
    await expect(viewer.locator('canvas')).toBeVisible();
  }
  expect(errors, errors.join('\n')).toHaveLength(0);
});
