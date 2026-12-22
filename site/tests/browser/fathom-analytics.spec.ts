import { expect, test } from '@playwright/test';

test('Fathom hosted billing and Lite distinction show in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/web-analytics/fathom-analytics/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '7 天试用需绑卡' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '开源 Fathom Lite 可自建' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: '7-day trial requires a card' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'Fathom Lite is self-hostable' })).toBeVisible();
  }
});
