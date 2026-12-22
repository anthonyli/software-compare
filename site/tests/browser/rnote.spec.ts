import { expect, test } from '@playwright/test';

test('Rnote distinguishes PDF markup and portable copies in both languages', async ({ page }) => {
  await page.goto('/p/pdf-tools/rnote/');
  await expect(page.locator('h1')).toContainText('Rnote');
  for (const [lang, format, editing] of [
    ['zh-CN', '.rnote 工程格式可能随版本变化', '未核实可编辑 PDF 原有文字'],
    ['en', '.rnote format may change between versions', 'editing existing PDF text or layout was not verified'],
  ] as const) {
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('body')).toContainText(format, { useInnerText: true });
    await expect(page.locator('body')).toContainText(editing, { useInnerText: true });
  }
});
