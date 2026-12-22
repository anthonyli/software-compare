import { expect, test } from '@playwright/test';

test('XDM torrent and upgrade details render in both languages and layouts', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/downloaders/xdm/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('main')).toContainText('磁力链接');
    await expect(page.locator('main')).toContainText('不会迁移旧设置和下载列表');
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('main')).toContainText('magnet links');
    await expect(page.locator('main')).toContainText('does not migrate old settings or the download list');
  }
});
