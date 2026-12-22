import { expect, test } from '@playwright/test';
test('OruxMaps GP distinguishes maps, routes and old free builds', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/outdoor-navigation/oruxmaps-gp/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '标为已弃用' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '底图本身不等于可离线算路' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'build deprecated' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'an offline basemap is not enough' })).toBeVisible();
  }
});
