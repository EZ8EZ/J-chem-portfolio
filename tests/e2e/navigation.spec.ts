import { test, expect } from '@playwright/test';

test('home renders masthead and key sections', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/James G\. Zhang/);
  await expect(page.getByRole('heading', { level: 1, name: 'James G. Zhang' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Research/ }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: /Appointments and training/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Selected publications/ })).toBeVisible();
  // At least one rendered 2D structure is present (key compounds figure).
  await expect(page.locator('.struct svg').first()).toBeVisible();
});

test('primary navigation works', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Publications' }).first().click();
  await expect(page).toHaveURL(/\/publications/);
  await expect(page.getByRole('heading', { name: /Publications/ })).toBeVisible();

  await page.getByRole('link', { name: 'Structures' }).first().click();
  await expect(page).toHaveURL(/\/molecules/);
  await expect(page.getByRole('heading', { name: /Structures/ }).first()).toBeVisible();
});

test('404 page renders', async ({ page }) => {
  const res = await page.goto('/this-does-not-exist');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: /No structure at this position/ })).toBeVisible();
});
