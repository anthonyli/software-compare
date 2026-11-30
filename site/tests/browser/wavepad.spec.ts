import { expect, test } from '@playwright/test';

test('WavePad shows noncommercial licensing and spectral editing in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/audio-editors/wavepad/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '免费版仅供非商用' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不只是 FFT 分析' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'limits the free edition to noncommercial use' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not just FFT analysis' })).toBeVisible();
  }
});
