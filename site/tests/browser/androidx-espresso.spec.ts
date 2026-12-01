import { expect, test } from '@playwright/test';

test('AndroidX Espresso displays Android-only and app-WebView scope in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/mobile-app-ui-testing/');
    await page.locator('a[href="/p/mobile-app-ui-testing/androidx-espresso/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/mobile-app-ui-testing\/androidx-espresso\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不支持 iOS 真机' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不等同于通用浏览器自动化' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'no physical iOS device support' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not general browser automation' })).toBeVisible();
  }
});
