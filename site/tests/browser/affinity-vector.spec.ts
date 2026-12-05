import { expect, test } from '@playwright/test';

test('Affinity Vector shows account and SVG limitations in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/vector-graphics/');
    await page.locator('a[href="/p/vector-graphics/affinity-vector/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/vector-graphics\/affinity-vector\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '需 Canva 账号' }).first()).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '选择栅格化' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'no charge with a Canva account' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'does not establish live co-editing' })).toBeVisible();
  }
});
