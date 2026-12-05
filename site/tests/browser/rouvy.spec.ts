import { expect, test } from '@playwright/test';
test('ROUVY explains paid trial and outdoor import limits', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/cycling-tools/rouvy/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '试用 7 天，需填信用卡' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '部分已连接的应用' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: '7-day trial requires a card' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'some connected apps' })).toBeVisible();
  }
});
