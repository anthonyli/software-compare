import { expect, test } from '@playwright/test';

test('ZBrush shows the platform limits in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/animation-3d/zbrush/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '不支持导出 OBJ、STL' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: 'ZSphere 结构绑定网格并摆姿' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'does not export common mesh formats' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'bind meshes to a ZSphere structure for posing' })).toBeVisible();
  }
});
