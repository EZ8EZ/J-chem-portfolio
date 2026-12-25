import { test, expect } from '@playwright/test';

test('quiz tab is reachable from the nav', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Quiz' }).first().click();
  await expect(page).toHaveURL(/\/quiz/);
  await expect(page.getByRole('heading', { name: /Research quiz/ }).first()).toBeVisible();
});

test('playing through records a score and shows the leaderboard', async ({ page }) => {
  await page.goto('/quiz');

  // Single-language view keeps the assertions simple.
  await page.getByRole('button', { name: 'English', exact: true }).click();

  await page.getByRole('button', { name: 'Begin', exact: true }).click();

  // The number of questions is data-driven; play until results appear.
  for (let step = 0; step < 40; step++) {
    const results = page.getByRole('heading', { name: 'Your score' });
    if (await results.isVisible().catch(() => false)) break;

    const card = page.locator('.quiz-card');
    const firstOption = card.locator('.quiz-opt').first();
    const fillInput = card.locator('.quiz-fill input');

    if (await firstOption.count()) {
      await firstOption.click();
    } else if (await fillInput.count()) {
      await fillInput.fill('copper');
    }

    await page.getByRole('button', { name: /Check answer/ }).click();
    // Feedback appears, then advance.
    await expect(page.locator('.quiz-feedback')).toBeVisible();
    await page.getByRole('button', { name: /Next question|See results/ }).click();
  }

  await expect(page.getByRole('heading', { name: 'Your score' })).toBeVisible();

  // Score is rendered as "n / N".
  await expect(page.locator('.quiz-results-score')).toContainText('/');

  // Leaderboard: save a score and see it listed.
  await page.getByLabel('Your initials or name').fill('TEST');
  await page.getByRole('button', { name: /Save score/ }).click();
  await expect(page.locator('.quiz-board table')).toBeVisible();
  await expect(page.locator('.quiz-board tr.you')).toContainText('TEST');

  // Replay returns to question 1.
  await page.getByRole('button', { name: /Play again/ }).click();
  await expect(page.locator('.quiz-progress-text')).toContainText('1');
});
