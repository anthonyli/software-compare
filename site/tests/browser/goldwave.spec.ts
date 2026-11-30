import { expect, test } from '@playwright/test';

test('GoldWave shows desktop trial and spectral limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/audio-editors/');
    await page.locator('a[href="/p/audio-editors/goldwave/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/audio-editors\/goldwave\/$/);
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '累计 2500 条' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '框选任意时频区域' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: '2,500 in total' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not a multitrack timeline' })).toBeVisible();
  }
});
