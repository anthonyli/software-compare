import { test, expect } from '@playwright/test';

for (const width of [1280, 390]) {
  test(`StrengthLog displays free limits and MCP scope at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/c/fitness-training/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await list.locator('a[href="/p/fitness-training/strengthlog/"]:visible').first().click();
    for (const [lang, cap, mcp] of [
      ['zh-CN', '自建计划和训练模板合计最多 5 个', 'MCP，默认只读'],
      ['en', 'five user-created programs and workout templates combined', 'Premium MCP is read-only by default'],
    ]) {
      const cssLang = lang === 'en' ? 'en' : 'zh';
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator(`.price-panel .t-${cssLang}`).filter({ hasText: cap })).toBeVisible();
      await expect(page.locator('.feature-row').first().locator(`p .t-${cssLang}`)).toContainText(mcp);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
