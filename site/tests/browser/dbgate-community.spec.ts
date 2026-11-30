import { expect, test } from '@playwright/test';

test('DbGate Community distinguishes cloud limits from local use in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/database-clients/dbgate-community/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '不是本地连接上限' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '社区版可编辑表数据' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'not a cap on local connections' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'Community can edit table data' })).toBeVisible();
  }
});
