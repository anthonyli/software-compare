import { expect, test } from '@playwright/test';

test('NativeScript mobile target boundaries render in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/mobile-frameworks/nativescript/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'iOS 本地构建需 macOS 与 Xcode' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '独立的 Web 构建流程' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Local iOS builds require macOS and Xcode' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'a separate web build' })).toBeVisible();
  }
});
