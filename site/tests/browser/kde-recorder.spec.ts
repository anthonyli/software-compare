import { expect, test } from '@playwright/test';

test('KDE Recorder shows the channel and input distinction bilingually', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'CF-Connecting-IP': '198.51.100.175' });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/audio-recorders/kde-recorder/');
    for (const lang of ['zh-CN', 'en']) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('.price-panel')).toContainText('Flathub 26.08.3', { useInnerText: true });
      await expect(page.locator('.feature-list')).toContainText(lang === 'en' ? 'does not mean per-app capture' : '不等于按应用录音', { useInnerText: true });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
