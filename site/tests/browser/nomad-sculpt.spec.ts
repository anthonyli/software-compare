import { expect, test } from '@playwright/test';

test('Nomad Sculpt shows separate licenses and export modes in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/animation-3d/nomad-sculpt/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '不能保存项目' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '不是关键帧或角色动画工具' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'project saving is disabled' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'not keyframe or character animation' })).toBeVisible();
  }
});
