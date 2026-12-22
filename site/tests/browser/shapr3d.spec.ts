import { test, expect } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`Shapr3D shows the free modeling cap and paid drawing exports at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/c/cad/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await list.locator('a[href="/p/cad/shapr3d/"]:visible').first().click();
    await expect(page).toHaveURL(/\/p\/cad\/shapr3d\/$/);
    for (const [lang, cap, output] of [
      ['zh-CN', '最多 2 个项目、每月 20 次', '工程图导出为 PDF，草图导出为 SVG'],
      ['en', 'up to two projects and 20 generative renders per month', 'export technical drawings to PDF and sketches to SVG'],
    ]) {
      const cssLang = lang === 'en' ? 'en' : 'zh';
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator(`.price-panel .t-${cssLang}`).filter({ hasText: cap })).toBeVisible();
      await expect(page.locator('.feature-row').nth(3).locator(`p .t-${cssLang}`)).toContainText(output);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
