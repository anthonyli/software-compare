import { expect, test } from '@playwright/test';
test('DBX shows its MongoDB workspace and format limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/database-clients/dbx/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '独立的 MongoDB 工作区' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不支持 JSON 数组导出' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'dedicated MongoDB workspace' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not JSON arrays' })).toBeVisible();
  }
});
