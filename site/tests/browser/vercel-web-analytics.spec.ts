import { expect, test } from '@playwright/test';

test('Vercel Analytics Hobby collection and UTM plan gates render in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/web-analytics/vercel-web-analytics/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '超额不能购买补量' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '基础 Pro 不含' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'extra Hobby events are not purchasable' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'or Enterprise, not base Pro' })).toBeVisible();
  }
});
