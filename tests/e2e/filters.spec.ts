import { test, expect } from '@playwright/test';

test('publication filters narrow the list', async ({ page }) => {
  await page.goto('/publications');
  const items = page.locator('[data-pub]');
  const total = await items.count();
  expect(total).toBeGreaterThan(4);

  // Undergraduate stage -> only the 2016 paper.
  await page.getByRole('button', { name: 'Undergraduate', exact: true }).click();
  await expect(page.locator('[data-pub]:visible')).toHaveCount(1);
  await expect(page.locator('#pub-count')).toHaveText(/1 of/);

  // Back to all.
  await page.locator('.chip[data-filter="stage"][data-value="all"]').click();
  await expect(page.locator('[data-pub]:visible')).toHaveCount(total);

  // First / co-first author only.
  await page.getByLabel(/First \/ co-first author only/).check();
  const firstCount = await page.locator('[data-pub]:visible').count();
  expect(firstCount).toBeGreaterThan(0);
  expect(firstCount).toBeLessThan(total);
});

test('molecule filters and search work', async ({ page }) => {
  await page.goto('/molecules');
  const cards = page.locator('[data-molecule]');
  const total = await cards.count();
  expect(total).toBe(9);

  await page.getByRole('button', { name: 'Reagents', exact: true }).click();
  const reagentCount = await page.locator('[data-molecule]:visible').count();
  expect(reagentCount).toBeGreaterThan(0);
  expect(reagentCount).toBeLessThan(total);

  await page.locator('.chip[data-filter="role"][data-value="all"]').click();
  await page.getByPlaceholder('Name…').fill('togni');
  await expect(page.locator('[data-molecule]:visible')).toHaveCount(2);
});
