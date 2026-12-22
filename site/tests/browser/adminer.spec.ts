import { expect, test } from '@playwright/test';
test('Adminer keeps host and database-plugin limits visible in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/database-clients/adminer/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '桌面分发已带 PHP' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'MongoDB、Redis 等走插件' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'desktop distributions bundle PHP' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'MongoDB and Redis require plugins' })).toBeVisible();
  }
});
