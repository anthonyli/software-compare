import { expect, test } from '@playwright/test';

test('51.LA V6 event allowance and separate heatmap billing render in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/web-analytics/51la-v6/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '最多 30 个事件定义' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '基础版另按热力采集量付费' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'up to 30 event definitions' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'Click heatmaps are supported and are metered separately' })).toBeVisible();
  }
});
