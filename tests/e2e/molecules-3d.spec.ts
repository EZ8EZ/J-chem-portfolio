import { test, expect } from '@playwright/test';

test('3D viewer loads a conformer without console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto('/molecules');
  // Styrene reliably has a PubChem 3D conformer.
  const card = page.locator('#styrene [data-molecule]');
  await card.getByRole('button', { name: 'View in 3D' }).click();
  // 3Dmol injects a <canvas> once the model renders.
  await expect(card.locator('canvas')).toBeVisible({ timeout: 20_000 });
  await expect(card.getByRole('button', { name: 'Show 2D' })).toBeVisible();
  expect(errors, errors.join('\n')).toHaveLength(0);
});

test('falls back to 2D when the 3D source is unavailable', async ({ page }) => {
  // Make every PubChem SDF request fail; the viewer should degrade gracefully.
  await page.route('**/pubchem.ncbi.nlm.nih.gov/**', (route) => route.abort());
  await page.goto('/molecules');
  const card = page.locator('#norbornene [data-molecule]');
  await card.getByRole('button', { name: 'View in 3D' }).click();
  await expect(card.locator('.mol3d-note')).toContainText(/not available|WebGL/i, {
    timeout: 20_000,
  });
  // The 2D structure is still in the DOM.
  await expect(card.locator('.structure')).toHaveCount(1);
});

test('falls back when WebGL is disabled', async ({ page }) => {
  await page.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype as unknown as {
      getContext: (id: string) => unknown;
    };
    const original = proto.getContext;
    proto.getContext = function (id: string) {
      if (id === 'webgl' || id === 'experimental-webgl' || id === 'webgl2') return null;
      return original.call(this, id);
    };
  });
  await page.goto('/molecules');
  const card = page.locator('#styrene [data-molecule]');
  await card.getByRole('button', { name: 'View in 3D' }).click();
  await expect(card.locator('.mol3d-note')).toContainText(/WebGL/i, { timeout: 15_000 });
});
