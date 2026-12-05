import { expect, test } from '@playwright/test';
test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.115' } });
test('Cap details distinguish GIF caps and supported system audio', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/p/screen-recorders/cap/');
    const rows = page.locator('.feature-row');
    for (const [lang, active, partial] of [['zh-CN', 'zh', '部分支持'], ['en', 'en', 'Partial']]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(rows.nth(2).locator('.feat')).toHaveAttribute('title', partial);
      const gif = rows.nth(5).locator(`p .t-${active}`);
      await expect(gif).toContainText('10–30 fps');
      await expect(gif).toContainText('MP4');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
    }
  }
});
