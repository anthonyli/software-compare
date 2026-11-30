import { expect, test } from '@playwright/test';

test('GoatCounter hosted limits and self-hosting appear in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/web-analytics/goatcounter/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '官网未列固定月度事件额度' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '支持 SQLite 和 PostgreSQL' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'no published monthly event allowance' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'SQLite or PostgreSQL' })).toBeVisible();
  }
});
