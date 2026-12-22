import { expect, test } from '@playwright/test';

test('XnView MP clarifies company licensing and RAW previews in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/photo-management/');
    await page.locator('a[href="/p/photo-management/xnview-mp/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/photo-management\/xnview-mp\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '公司使用须购买许可' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不是 RAW 显影器' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Company use requires a paid license' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not a RAW developer' })).toBeVisible();
  }
});
