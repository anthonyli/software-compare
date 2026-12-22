import { expect, test } from '@playwright/test';

test('gpx.studio displays routing privacy and cycling profiles', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/outdoor-navigation/gpx-studio/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '锚点坐标会发给算路服务' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '砾石车和山地车' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Online routing sends anchor coordinates' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'gravel bike and mountain bike' })).toBeVisible();
  }
});
