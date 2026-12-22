import { expect, test } from '@playwright/test';

test('Taro native and web route boundaries render in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/mobile-frameworks/taro/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '不能假定 Vue 项目' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '鸿蒙有单独的 React Native 方案' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Do not assume a Vue project' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'HarmonyOS has a separate React Native path' })).toBeVisible();
  }
});
