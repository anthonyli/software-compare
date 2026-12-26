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

test('offline maps show platform-specific backup and export-before-uninstall in both languages', async ({ page }) => {
  const body = page.locator('body');
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    for (const [id, zh, en] of [
      ['comaps', ['iOS 支持通过 iCloud 同步收藏与轨迹', 'Android 可定期将收藏导出至设备指定目录', '卸载会删除设备上的收藏与轨迹，建议先手动导出'], ['iCloud can sync bookmarks and tracks', 'Android can periodically export bookmarks to a selected local directory', 'Export before uninstalling, which removes local bookmarks and tracks from the device']],
      ['organic-maps', ['iCloud 备份和同步收藏与轨迹；也可独立手动导出'], ['iCloud can back up and sync bookmarks and tracks; manual export is also available independently']],
    ] as const) {
      await page.goto('/p/outdoor-navigation/' + id + '/');
      await page.locator('[data-lang="zh-CN"]').click();
      for (const text of zh) await expect(body).toContainText(text, { useInnerText: true });
      await page.locator('[data-lang="en"]').click();
      for (const text of en) await expect(body).toContainText(text, { useInnerText: true });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
