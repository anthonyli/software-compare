import { expect, test } from '@playwright/test';
test('Navicat Lite shows the organization cap and edition limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/database-clients/navicat-premium-lite/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '每个组织最多 5 个免费用户账户' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '未将 Excel 导入或导出列入 Lite' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: '5 free user accounts per organization' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'excludes Excel import and export from Lite' })).toBeVisible();
  }
});
