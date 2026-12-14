import { expect, test } from '@playwright/test';

test('CadQuery explains geometry export and the original script in both languages', async ({ page }) => {
  await page.goto('/p/cad/cadquery/');
  await expect(page.locator('h1')).toContainText('CadQuery');
  for (const [lang, original, limits] of [
    ['zh-CN', '交换文件不保留 Python 参数和建模逻辑', '未核实原生 DWG'],
    ['en', 'Exchange files do not preserve Python parameters or modeling logic', 'native DWG support was not verified'],
  ] as const) {
    await page.locator(`[data-lang="${lang}"]`).click();
    await expect(page.locator('body')).toContainText(original, { useInnerText: true });
    await expect(page.locator('body')).toContainText(limits, { useInnerText: true });
  }
});
