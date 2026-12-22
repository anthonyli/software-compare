import { expect, test } from '@playwright/test';

test('Dioxus distinguishes mobile renderers and toolchains in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/mobile-frameworks/');
    await page.locator('a[href="/p/mobile-frameworks/dioxus/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/mobile-frameworks\/dioxus\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'WGPU 渲染器仍属实验功能' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '系统 WebView 是常规渲染方式' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'The WGPU renderer is experimental' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'the system WebView is the usual renderer' })).toBeVisible();
  }
});
