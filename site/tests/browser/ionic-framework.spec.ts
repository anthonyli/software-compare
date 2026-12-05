import { expect, test } from '@playwright/test';

test('Ionic WebView and build limits render in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/mobile-frameworks/ionic-framework/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'iOS 本地构建需 macOS 与 Xcode' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不是原生控件映射' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Local iOS builds require macOS and Xcode' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'rather than mapping to native widgets' })).toBeVisible();
  }
});
