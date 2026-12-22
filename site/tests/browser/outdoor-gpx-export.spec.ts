import { expect, test } from '@playwright/test';

test('outdoor GPX comparison and export plan restrictions are bilingual', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/c/outdoor-navigation/');
    const matrix = page.locator(width >= 1024 ? '#matrix' : '#card-list');
    await page.locator('[data-lang="zh-CN"]').click();
    await expect(matrix.getByText('GPX 文件导出', { exact: true }).first()).toBeVisible();
    await page.locator('[data-lang="en"]').click();
    await expect(matrix.getByText('GPX file export', { exact: true }).first()).toBeVisible();
    await page.goto('/p/outdoor-navigation/alltrails/');
    const row = page.locator('.feature-row').filter({ hasText: 'GPX file export' });
    const en = row.locator('.t-en').filter({ hasText: 'Base can export your own recorded activities on the website only.' });
    await expect(en).toBeVisible();
    await expect(en).toContainText('Exporting custom routes or verified trails requires Plus or Peak, on the web or in the mobile app.');
    await page.locator('[data-lang="zh-CN"]').click();
    const zh = row.locator('.t-zh').filter({ hasText: '免费 Base 可在网页导出自己记录的活动' });
    await expect(zh).toBeVisible();
    await expect(zh).toContainText('在网页或手机导出自定义路线或官方核实路线需 Plus 或 Peak');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
