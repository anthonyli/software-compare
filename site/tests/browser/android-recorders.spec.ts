import { expect, test } from '@playwright/test';

test('Android recorders show distribution channel boundaries in both languages and layouts', async ({ page }) => {
  const entries = [
    ['fossify-voice-recorder', '该渠道标记为 Beta', 'labels this listing Beta'],
    ['dimowner-audio-recorder', 'F-Droid 当前推荐 2.5.0', 'F-Droid currently recommends 2.5.0'],
  ] as const;
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    for (const [id, zh, en] of entries) {
      await page.goto('/c/audio-recorders/');
      const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
      await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();
      const path = `/p/audio-recorders/${id}/`;
      await list.locator(`a[href="${path}"]`).first().click();
      await expect(page).toHaveURL(url => url.pathname === path);
      await page.getByRole('button', { name: '中文', exact: true }).click();
      await expect(page.locator('.price-panel .t-zh').filter({ hasText: zh })).toBeVisible();
      await page.getByRole('button', { name: 'EN', exact: true }).click();
      await expect(page.locator('.price-panel .t-en').filter({ hasText: en })).toBeVisible();
    }
  }
});
