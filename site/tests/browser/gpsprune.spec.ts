import { expect, test } from '@playwright/test';

test('GpsPrune shows Java and cached-map boundaries on desktop and mobile', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/outdoor-navigation/gpsprune/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'Java 21' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不是可整区下载的离线地图' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Java 21 or later' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not a downloadable region map' })).toBeVisible();
  }
});
