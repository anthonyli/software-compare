import { expect, test } from '@playwright/test';

test('Vosk shows local setup and model terms in both languages', async ({ page }) => {
  await page.goto('/p/transcription-tools/vosk/');
  await expect(page.locator('h1')).toContainText('Vosk');
  for (const [lang, model, wheels] of [
    ['zh-CN', '模型许可各自核对', '未列 macOS 包'],
    ['en', 'check each model separately', 'no macOS wheel'],
  ] as const) {
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('body')).toContainText(model, { useInnerText: true });
    await expect(page.locator('body')).toContainText(wheels, { useInnerText: true });
  }
});
