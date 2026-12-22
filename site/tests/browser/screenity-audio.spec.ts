import { expect, test } from '@playwright/test';

test('Screenity on Mac distinguishes system audio from tab audio', async ({ page }) => {
  await page.goto('/p/screen-recorders/screenity/');
  await expect(page.locator('h1')).toContainText('Screenity');
  for (const [lang, version, fallback] of [
    ['zh-CN', 'Chrome 141 及以上', '只能录标签页声音'],
    ['en', 'Chrome 141 or later', 'can only capture tab audio'],
  ] as const) {
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('body')).toContainText(version, { useInnerText: true });
    await expect(page.locator('body')).toContainText(fallback, { useInnerText: true });
  }
});
