import { expect, test } from '@playwright/test';

test('urfave/cli shows configuration and shell setup boundaries in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/cli-frameworks/urfave-cli/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '另加 cli-altsrc 扩展' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '用户还需加载对应的脚本' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: 'separate cli-altsrc extension' })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'load the shell-specific script' })).toBeVisible();
  }
});
