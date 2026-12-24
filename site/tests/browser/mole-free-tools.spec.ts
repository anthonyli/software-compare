import { expect, test } from '@playwright/test';

test('Mole shows free viewing and limited registry cleanup in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/cleaners/mole/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '免费查看不等于可无限执行删除' })).toBeVisible();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: 'Mac 与 Windows 合计最多 3 台电脑' })).toBeVisible();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '从首次使用即需许可' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不是通用注册表清理工具' })).toBeVisible();
    await expect(page.locator('dd').filter({ hasText: '1.76.0 · 2026-12-05 18:17' })).toBeVisible();
    await expect(page.locator('p .t-zh').filter({ hasText: 'Mac 稳定版 1.22.0' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('p .t-en').filter({ hasText: 'Mac stable 1.22.0' })).toBeVisible();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Free viewing does not imply unlimited deletion' })).toBeVisible();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'Up to three computers total across Mac and Windows' })).toBeVisible();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'turning them off requires none' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not a general-purpose registry cleaner' })).toBeVisible();
  }
});
