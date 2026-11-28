import { test, expect } from '@playwright/test';

test('home renders hero and key sections', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/James G\. Zhang/);
  await expect(page.getByRole('heading', { level: 1, name: 'James G. Zhang' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Programs' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Education and appointments' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'The proteins behind the chemistry' })
  ).toBeVisible();
  // At least one rendered structure is present.
  await expect(page.locator('.structure svg').first()).toBeVisible();
});

test('primary navigation works', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Publications' }).first().click();
  await expect(page).toHaveURL(/\/publications/);
  await expect(page.getByRole('heading', { level: 1, name: 'Publications' })).toBeVisible();

  await page.getByRole('link', { name: 'Molecules' }).first().click();
  await expect(page).toHaveURL(/\/molecules/);
  await expect(page.getByRole('heading', { name: 'Compounds in the work' })).toBeVisible();
});

test('404 page renders', async ({ page }) => {
  const res = await page.goto('/this-does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /No structure at this position/ })).toBeVisible();
});
