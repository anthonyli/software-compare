import { test, expect } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`3D slicers cover and comparison work at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.locator('#topic-creative-cad3d').click();
    const cover = page.locator('#categories img[src="/categories/3d-print-slicers.svg"]');
    await cover.scrollIntoViewIfNeeded();
    await expect.poll(() => cover.evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    await page.goto('/c/3d-print-slicers/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    for (const id of ['orcaslicer','prusaslicer','ultimaker-cura','bambu-studio','superslicer','creality-print','ideamaker','flashprint-5','simplify3d','lychee-slicer']) {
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

for (const width of [1280, 390]) {
  test(`added slicers keep print-host and cloud scope clear at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const [id, expected] of [['superslicer', 'Moonraker'], ['creality-print', 'Creality Cloud'], ['ideamaker', 'OctoPrint'], ['flashprint-5', 'Adventurer 4/4 Lite'], ['simplify3d', 'Snapmaker']]) {
      await page.goto('/c/3d-print-slicers/');
      const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
      await list.locator(`a[href="/p/3d-print-slicers/${id}/"]:visible`).first().click();
      for (const [lang, selector] of [['zh-CN', 'zh'], ['en', 'en']]) {
        await page.locator(`[data-lang="${lang}"]`).click();
        await expect(page.locator('.feature-row').nth(4).locator(`p .t-${selector}`)).toContainText(expected);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
    }
  });
}

test('Lychee shows the free export and limited offline use in both languages', async ({page}) => {
  for (const [width,lang] of [[1280,'zh-CN'],[390,'en']] as const) {
    await page.setViewportSize({width,height:900});
    await page.goto('/p/3d-print-slicers/lychee-slicer/');
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('.price-panel')).toContainText(lang==='en'?'Offline use lasts up to seven days':'离线最多 7 天',{useInnerText:true});
    await expect(page.locator('.feature-row').first()).toContainText(lang==='en'?'ads on export':'导出时有广告',{useInnerText:true});
    await expect(page.locator('.price-panel')).toContainText(lang==='en'?'November 30 at 12:00 and December 3 at 19:00':'2026-11-30 12:00 至 12-03 19:00',{useInnerText:true});
    await expect(page.locator('.price-panel')).toContainText(lang==='en'?'macOS/Linux and downloads outside that window':'macOS/Linux 和时间窗外下载',{useInnerText:true});
    await expect(page.locator('.price-panel')).toContainText(lang==='en'?'not offered as an automatic update':'不提供自动更新',{useInnerText:true});
    await expect(page.locator('a[href="https://lychee.co/whats-new/lychee-slicer-8-0-5-security-notice"]')).toHaveCount(1);
  }
});
