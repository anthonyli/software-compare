import { expect, test } from '@playwright/test';
test('Compass exposes edition limits and correctly scopes its import/export in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/database-clients/mongodb-compass/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'Isolated 版保留文档编辑' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不能代替数据库备份' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Isolated edition retains document editing' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'it is not a database backup' })).toBeVisible();
  }
});
