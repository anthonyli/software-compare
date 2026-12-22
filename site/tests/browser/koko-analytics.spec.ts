import { expect, test } from '@playwright/test';

test('Koko Analytics separates basic WordPress statistics from Pro in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/web-analytics/');
    await page.locator('a[href="/p/web-analytics/koko-analytics/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/web-analytics\/koko-analytics\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '免费版无需账号或绑卡' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'UTM 推广归因需要 Pro' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'No account or card is required' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'UTM campaign attribution requires Pro' })).toBeVisible();
  }
});
