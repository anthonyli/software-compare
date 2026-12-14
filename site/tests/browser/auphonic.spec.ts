import { expect, test } from '@playwright/test';

test('Auphonic shows free limits and cloud retention in both languages', async ({ page }) => {
  for (const [lang, card, privacy] of [
    ['zh-CN', '注册无需绑卡', '选中的音视频或片段可能被另留'],
    ['en', 'without a card at sign-up', 'selected media or excerpts may be retained separately'],
  ] as const) {
    await page.goto('/p/audio-editors/auphonic/');
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('h1')).toContainText('Auphonic');
    await expect(page.locator('body')).toContainText(card, { useInnerText: true });
    await expect(page.locator('body')).toContainText(privacy, { useInnerText: true });
  }
});
