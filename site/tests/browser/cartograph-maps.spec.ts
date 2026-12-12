import { expect, test } from '@playwright/test';

test('Cartograph renders offline routing and separate Watch pricing in both languages', async ({ page }) => {
  for (const [width, lang, map, price] of [
    [1280, 'zh-CN', '离线地图不等于免费离线算路', 'Apple Watch 单独内购 US$3.99'],
    [390, 'en', 'offline maps do not mean free offline routing', 'separate US$3.99 purchase'],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/p/outdoor-navigation/cartograph-maps/');
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('body')).toContainText(map, { useInnerText: true });
    await expect(page.locator('body')).toContainText(price, { useInnerText: true });
  }
});
