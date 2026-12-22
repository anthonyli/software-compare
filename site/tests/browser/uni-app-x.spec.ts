import { expect, test } from '@playwright/test';

test('uni-app x renders the license and Web versus App boundaries in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/mobile-frameworks/uni-app-x/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '官方仍有未开源部分' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '仍运行在 VDOM 模式' })).toBeVisible();
    await expect(page.locator('.meta-list .t-zh').filter({ hasText: '部分开源' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'DCloud still has unreleased source' })).toBeVisible();
    await expect(page.locator('.meta-list .t-en').filter({ hasText: 'Partially open source' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'still runs in VDOM mode' })).toBeVisible();
  }
});
