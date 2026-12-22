import { expect, test } from '@playwright/test';

test('PostHog quotas and heatmap limits show in both languages', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/p/web-analytics/posthog/');
    await page.getByRole('button', { name: '中文', exact: true }).click();
    await expect(page.locator('.price-panel .t-zh').filter({ hasText: '每月 100 万分析事件、5,000 条会话录制' })).toBeVisible();
    await expect(page.locator('.feature-list .t-zh').filter({ hasText: '免费档最多采集手选 3 页' })).toBeVisible();
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('.price-panel .t-en').filter({ hasText: "with one month of recording retention" })).toBeVisible();
    await expect(page.locator('.feature-list .t-en').filter({ hasText: 'up to three selected pages' })).toBeVisible();
  }
});
