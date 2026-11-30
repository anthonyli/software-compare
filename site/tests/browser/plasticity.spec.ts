import { expect, test } from '@playwright/test';
test('Plasticity distinguishes render preview and a limited trial in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/animation-3d/plasticity/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '普通试用 30 天，不可商用' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'HDRI 视口预览' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: '30-day trial is noncommercial' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'HDRI viewport preview' })).toBeVisible();
  }
});
