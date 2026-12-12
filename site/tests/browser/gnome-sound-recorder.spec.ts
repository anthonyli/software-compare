import { expect, test } from '@playwright/test';
test('GNOME Sound Recorder shows Linux publishing and microphone scope bilingually', async ({ page }) => {
  await page.setExtraHTTPHeaders({ 'CF-Connecting-IP': '198.51.100.174' });
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/audio-recorders/gnome-sound-recorder/');
    for (const lang of ['zh-CN', 'en']) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('.price-panel')).toContainText(lang === 'en' ? 'not verified by GNOME' : '未获 GNOME 验证', { useInnerText: true });
      await expect(page.locator('.feature-list')).toContainText(lang === 'en' ? 'Direct whole-system recording was not verified' : '未核实直接录取全部系统声音', { useInnerText: true });
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
