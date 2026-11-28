import { test, expect } from '@playwright/test';

test('theme toggle switches and persists', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  await page.getByRole('button', { name: /Toggle light or dark/i }).click();
  const chosen = await html.getAttribute('data-theme');
  expect(chosen === 'light' || chosen === 'dark').toBeTruthy();

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', chosen!);
});
