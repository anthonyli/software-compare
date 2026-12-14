import { expect, test } from '@playwright/test';

test('Kup distinguishes the versioned archive from a deletion-propagating mirror', async ({ page }) => {
  await page.goto('/p/file-backup/kup/');
  await expect(page.locator('h1')).toContainText('Kup');
  for (const [lang, mirror, verification] of [
    ['zh-CN', '把源文件的删除反映到目标', '不会证明所有备份文件都可恢复'],
    ['en', 'propagates source deletions to the destination', 'does not prove every backed-up file can be restored'],
  ] as const) {
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('body')).toContainText(mirror, { useInnerText: true });
    await expect(page.locator('body')).toContainText(verification, { useInnerText: true });
  }
});
