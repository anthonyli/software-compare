import {test, expect} from '@playwright/test';
test.use({extraHTTPHeaders: {'CF-Connecting-IP':'192.0.2.92'}});

test('Memos stable offline boundary renders at desktop and mobile widths', async ({page}) => {
  for (const width of [1280,390]) {
    await page.setViewportSize({width,height:900});
    await page.goto('/c/note-taking/');
    const list=page.locator(width===1280?'#matrix':'#card-list');
    await expect(list.locator('[data-product-id="memos"]')).toBeVisible();
    await page.goto('/p/note-taking/memos/');
    for (const [lang, cls, stable] of [['zh-CN','zh','稳定版 26.11.3 不含新离线模式'],['en','en','Stable 26.11.3 does not include the new offline mode']]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('h1')).toContainText('Memos');
      await expect(page.locator('.feature-row').nth(6).locator(`p .t-${cls}`)).toContainText(stable);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    }
  }
});
