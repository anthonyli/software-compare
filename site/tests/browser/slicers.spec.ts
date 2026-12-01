import { test, expect } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`3D slicers cover and comparison work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    const cover = page.locator('#categories img[src="/categories/3d-print-slicers.svg"]');
    await cover.scrollIntoViewIfNeeded();
    await expect.poll(() => cover.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await page.goto('/c/3d-print-slicers/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    for (const id of ['orcaslicer','prusaslicer','ultimaker-cura','bambu-studio']) {
      await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();
    }
    await list.locator('a[href="/p/3d-print-slicers/bambu-studio/"]:visible').first().click();
    for (const [lang,text] of [['zh-CN','不装网络插件也能切片'],['en','slicing without the networking plugin']]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('.feature-row').first().locator(`p .t-${lang==='en'?'en':'zh'}`)).toContainText(text);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
