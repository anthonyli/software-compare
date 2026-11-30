import { expect, test } from '@playwright/test';
test('Patrol exposes signing and WebView limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/mobile-app-ui-testing/patrol/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '配置签名与描述文件' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'Android 标为有限' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'signing and provisioning' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'flags Android as limited' })).toBeVisible();
  }
});
