import { expect, test } from '@playwright/test';

test('offline map limits and track navigation render in both languages', async ({ page }) => {
  const body = page.locator('body');
  for (const [id, zh, en] of [
    ['fitotrack', '提前下载所需地区的底图', 'download the map for your region in advance'],
    ['osmand', '免费版可下载一个地区', 'one free region'],
    ['organic-maps', '本次官方仅列 iOS', 'for iOS only'],
  ]) {
    await page.goto('/p/outdoor-navigation/' + id + '/');
    await page.locator('[data-lang="zh-CN"]').click();
    await expect(body).toContainText(zh, { useInnerText: true });
    await page.locator('[data-lang="en"]').click();
    await expect(body).toContainText(en, { useInnerText: true });
  }
});
