import { expect, test } from '@playwright/test';

test('Ride with GPS activity link caveat is visible in both languages', async ({ page }) => {
  for (const [width, lang, full, oldLink] of [
    [1280, 'zh-CN', '看到完整轨迹，转发后也一样', '重新开启后旧链接会恢复'],
    [390, 'en', 'the full track to anyone holding it, even after forwarding', 'restores the old link'],
  ] as const) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/p/outdoor-navigation/ride-with-gps/');
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('body')).toContainText(full, { useInnerText: true });
    await expect(page.locator('body')).toContainText(oldLink, { useInnerText: true });
  }
});
