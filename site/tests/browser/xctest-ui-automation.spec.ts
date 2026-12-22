import { expect, test } from '@playwright/test';

test('Apple UI testing displays Personal Team and WebView boundaries in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/mobile-app-ui-testing/');
    await page.locator('a[href="/p/mobile-app-ui-testing/xctest-ui-automation/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/mobile-app-ui-testing\/xctest-ui-automation\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '设备描述文件七天后到期' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不提供通用 DOM 或浏览器上下文' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'provisioning profiles expire after seven days' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not a general DOM or browser context' })).toBeVisible();
  }
});
