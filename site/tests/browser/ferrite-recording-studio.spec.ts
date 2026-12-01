import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '198.51.100.236' } });

test('Ferrite has regional pricing and a documented track handoff in both locales', async ({ page }) => {
  const href = '/p/audio-editors/ferrite-recording-studio/';
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/audio-editors/');
    const entries = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await expect(entries.locator('[data-product-id="ferrite-recording-studio"]')).toBeVisible();
    await entries.locator(`a[href="${href}"]`).first().click();
    await expect(page).toHaveURL(url => url.pathname === href);
    for (const [locale, lang, regional, track, paid] of [
      ['zh-CN', 'zh', '中国大陆 App Store ¥198，美国 App Store US$29.99', '每轨一个音频文件，不是可编辑工程', '付费档提供'],
      ['en', 'en', 'CNY 198 on the mainland China App Store and US$29.99', 'one audio file per track, not an editable project', 'On paid plans'],
    ] as const) {
      await page.locator(`[data-lang="${locale}"]`).click();
      await expect(page.locator(`.price-panel .t-${lang}`).filter({ hasText: regional })).toBeVisible();
      await expect(page.locator(`.feature-list .t-${lang}`).filter({ hasText: track })).toBeVisible();
      await expect(page.locator('.feature-list .feature-row').nth(2).locator('.feat')).toHaveAttribute('title', paid);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
