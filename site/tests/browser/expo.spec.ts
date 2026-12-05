import { expect, test } from '@playwright/test';

test('Expo Go limits and native development builds render in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/mobile-frameworks/expo/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '不能加载未内置的原生代码' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '需放进自己的开发构建' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'cannot load native code not bundled with it' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'must be included in your own development build' })).toBeVisible();
  }
});
