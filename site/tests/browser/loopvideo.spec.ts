import { test, expect } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.89' } });

test('LoopVideo presents local looping and AI limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/c/video-editors/');
    const layout = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await expect(layout.locator('[data-product-id="loopvideo"]')).toBeVisible();
    await page.goto('/p/video-editors/loopvideo/');
    for (const lang of ['zh-CN', 'en']) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('h1')).toContainText('LoopVideo');
      const only = lang === 'en' ? 'AI processing sends extracted boundary frames' : 'AI 处理会发送提取的首尾帧';
      await expect(page.getByText(only, { exact: false }).filter({ visible: true }).first()).toBeVisible();
      const extender = lang === 'en' ? 'separate free extender accepts source videos up to one hour' : '独立延长工具接受最长 1 小时';
      await expect(page.getByText(extender, { exact: false }).filter({ visible: true }).first()).toBeVisible();
      await expect(page.locator('.feature-row').nth(3).locator('p ' + (lang === 'en' ? '.t-en' : '.t-zh'))).toContainText(lang === 'en' ? 'approximately five-second bridge' : '约 5 秒的首尾衔接');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
