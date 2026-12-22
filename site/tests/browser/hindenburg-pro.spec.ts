import { expect, test } from '@playwright/test';
test('Hindenburg shows trial and platform limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/audio-editors/hindenburg-pro/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '无需绑卡' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'Windows 上使用 VST3' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'does not require a card' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'VST3 on Windows and AU on macOS' })).toBeVisible();
  }
});
