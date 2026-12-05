import { expect, test } from '@playwright/test';
test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.162' } });
test('webpage archiving shows the three tools with both localized layouts', async ({ page }) => {
 for (const width of [1280, 390]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/c/webpage-archiving/');
  const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
  for (const id of ['monolith', 'singlefile', 'webscrapbook']) await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();
  await page.goto('/p/webpage-archiving/monolith/');
  for (const lang of ['zh-CN', 'en']) {
   await page.locator(`[data-lang="${lang}"]`).click();
   const english = lang === 'en', active = english ? 'en' : 'zh';
   const rows = page.locator('.feature-row');
   await expect(rows.nth(1).locator('.feat')).toHaveAttribute('title', english ? 'Partial' : '部分支持');
   await expect(rows.nth(1).locator(`p .t-${active}`)).toContainText(english ? 'No built-in JavaScript rendering engine' : '自身不执行 JavaScript');
   await expect(rows.nth(3).locator(`p .t-${active}`)).toContainText(english ? 'browser-saved MHTML' : '读取浏览器保存的 MHTML');
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
 }
});

test('WebScrapBook shows local saving separate from MHTML in both languages', async ({ page }) => {
 for (const width of [1280, 390]) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto('/p/webpage-archiving/webscrapbook/');
  for (const lang of ['zh-CN', 'en']) {
   await page.locator(`[data-lang="${lang}"]`).click();
   const active = lang === 'en' ? 'en' : 'zh';
   const rows = page.locator('.feature-row');
   await expect(rows.nth(1).locator(`p .t-${active}`)).toContainText(lang === 'en' ? 'a selection' : '选区');
   await expect(rows.nth(3).locator(`p .t-${active}`)).toContainText(lang === 'en' ? 'MHTML is not listed' : '未列出 MHTML');
   await expect(rows.nth(4).locator('.feat')).toHaveAttribute('title', lang === 'en' ? 'Yes' : '支持');
   await expect(page.locator(`.pill .t-${active}`).filter({ hasText: /^Firefox Android$/ })).toBeVisible();
   await expect(page.locator('dd').filter({ hasText: '2.27.3 · 2026-09-18' })).toBeVisible();
   await expect(page.locator(`p .t-${active}`).filter({ hasText: lang === 'en' ? 'Firefox can capture and edit pages' : 'Firefox 中保存和编辑网页' })).toBeVisible();
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
 }
});

test('archive defaults appear in both languages without promising offline interaction', async ({ page }) => {
  await page.setViewportSize({width: 390, height: 900});
  for (const id of ['singlefile', 'webscrapbook']) {
    await page.goto(`/p/webpage-archiving/${id}/`);
    const format = page.locator('.feature-row').first();
    await page.locator('[data-lang="zh-CN"]').click();
    await expect(format.locator('p .t-zh')).toContainText('默认移除原网页脚本');
    await page.locator('[data-lang="en"]').click();
    await expect(format.locator('p .t-en')).toContainText('interactions that depend on them may not work');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
