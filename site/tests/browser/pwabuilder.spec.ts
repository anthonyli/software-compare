import { expect, test } from '@playwright/test';

test('PWABuilder shows HTTPS requirements and Windows package scope', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/website-to-desktop/');
    await page.locator('a[href="/p/website-to-desktop/pwabuilder/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/website-to-desktop\/pwabuilder\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '官方要求公开 HTTPS 网址' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '测试包不等于商店发布' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Requires a public HTTPS URL' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'A test package is not a store release' })).toBeVisible();
  }
});
