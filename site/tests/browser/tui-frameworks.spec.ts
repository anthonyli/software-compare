import { expect, test } from '@playwright/test';

test.use({ extraHTTPHeaders: { 'CF-Connecting-IP': '192.0.2.234' } });

test('TUI category preserves capabilities and translations across screen sizes', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ['en', 'zh-CN']) {
      const english = lang === 'en';
      await page.goto('/c/tui-frameworks/');
      await page.locator(`[data-lang="${lang}"]`).click();
      const products = page.locator(width === 1280 ? '#matrix' : '#card-list');
      for (const id of ['bubble-tea', 'ratatui', 'textual', 'terminal-gui', 'spectre-console', 'prompt-toolkit']) {
        await expect(products.locator(`[data-product-id="${id}"]`)).toBeVisible();
      }
      await expect(page.locator('h1')).toContainText(english ? 'Terminal UI frameworks' : '终端交互界面框架');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      for (const [id, index, noteEn, noteZh] of [
        ['bubble-tea', 1, 'separate Bubbles package', '独立 Bubbles 包'],
        ['ratatui', 2, 'from a backend such as Crossterm', '后端读取键鼠事件'],
        ['textual', 4, 'requires a separate service', '需另启服务'],
      ] as const) {
        await page.goto(`/p/tui-frameworks/${id}/`);
        await page.locator(`[data-lang="${lang}"]`).click();
        const row = page.locator('.feature-row').nth(index);
        await expect(row.locator('.feat')).toHaveAttribute('title', english ? 'Partial' : '部分支持');
        const note = english ? noteEn : noteZh;
        await expect(row.getByText(note, { exact: false }).filter({ visible: true })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      }
      await page.goto('/p/tui-frameworks/spectre-console/');
      await page.locator(`[data-lang="${lang}"]`).click();
      const input = page.locator('.feature-row').nth(2);
      await expect(input.locator('.feat')).toHaveAttribute('title', english ? 'Partial' : '部分支持');
      const testing = page.locator('.feature-row').nth(3);
      const active = testing.locator(english ? 'p .t-en' : 'p .t-zh').filter({ hasText: 'TestConsole' });
      const inactive = testing.locator(english ? 'p .t-zh' : 'p .t-en').filter({ hasText: 'TestConsole' });
      await expect(active).toBeVisible();
      await expect(inactive).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.goto('/p/tui-frameworks/terminal-gui/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('.feature-row').nth(3).getByText(english ? 'render buffer capture' : '捕获绘制缓冲区', { exact: false }).filter({ visible: true })).toBeVisible();
      await expect(page.locator('.feature-row').nth(4).getByText(english ? 'Browser support was not confirmed' : '未确认浏览器运行', { exact: false }).filter({ visible: true })).toBeVisible();
      await page.goto('/p/tui-frameworks/prompt-toolkit/');
      await page.locator(`[data-lang="${lang}"]`).click();
      const notes = page.locator('.feature-row');
      const activeLang = english ? 'en' : 'zh';
      await expect(notes.nth(3).locator(`p .t-${activeLang}`)).toContainText('DummyOutput');
      await expect(notes.nth(4).locator(`p .t-${activeLang}`)).toContainText(english ? 'does not establish native browser support' : '未核实原生浏览器运行');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});

for (const width of [1280, 390]) {
  test(`Ink distinguishes keyboard and static rendering from browser support at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/c/tui-frameworks/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await expect(list.locator('[data-product-id="ink"]')).toBeVisible();
    await list.locator('a[href="/p/tui-frameworks/ink/"]:visible').first().click();
    for (const [lang, cls, partial, no, input] of [
      ['zh-CN', 'zh', '部分支持', '不支持', '丢弃鼠标报告'],
      ['en', 'en', 'Partial', 'No', 'drops mouse reports'],
    ]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      const rows = page.locator('.feature-row');
      await expect(rows.nth(2).locator('.feat')).toHaveAttribute('title', partial);
      await expect(rows.nth(2).locator(`p .t-${cls}`)).toContainText(input);
      await expect(rows.nth(3).locator(`p .t-${cls}`)).toContainText('renderToString');
      await expect(rows.nth(4).locator('.feat')).toHaveAttribute('title', no);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}

for (const width of [1280, 390]) {
  test(`tview shows scoped mouse support and simulated testing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/c/tui-frameworks/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await expect(list.locator('[data-product-id="tview"]')).toBeVisible();
    await list.locator('a[href="/p/tui-frameworks/tview/"]:visible').first().click();
    for (const [lang, cls, input, web] of [
      ['zh-CN', 'zh', '鼠标默认关闭', '不是 Web 部署'],
      ['en', 'en', 'Mouse support is off by default', 'not Web deployment'],
    ]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      const rows = page.locator('.feature-row');
      await expect(rows.nth(2).locator(`p .t-${cls}`)).toContainText(input);
      await expect(rows.nth(3).locator(`p .t-${cls}`)).toContainText('Application.SetScreen');
      await expect(rows.nth(4).locator(`p .t-${cls}`)).toContainText(web);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}

for (const width of [1280, 390]) {
  test(`Notcurses shows conditional mouse input and upstream-only tests at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/c/tui-frameworks/');
    const list = page.locator(width === 1280 ? '#matrix' : '#card-list');
    await expect(list.locator('[data-product-id="notcurses"]')).toBeVisible();
    await list.locator('a[href="/p/tui-frameworks/notcurses/"]:visible').first().click();
    for (const [lang, cls, web] of [
      ['zh-CN', 'zh', '未核实浏览器内直接运行的官方后端'],
      ['en', 'en', 'running directly in the browser was not verified'],
    ]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      const rows = page.locator('.feature-row');
      await expect(rows.nth(2).locator(`p .t-${cls}`)).toContainText('notcurses_mice_enable');
      await expect(rows.nth(3).locator(`p .t-${cls}`)).toContainText('CTest');
      await expect(rows.nth(4).locator(`p .t-${cls}`)).toContainText(web);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}

test('OpenTUI and Lanterna show practical limits and tests in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/tui-frameworks/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const id of ['opentui','lanterna'])await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();
  for(const [id,zh,en,helper] of [['opentui','实验 FFI','experimental FFI','createTestRenderer'],['lanterna','不能把 Swing 窗口等同于原生控制台','a Swing window is not a native console','DefaultVirtualTerminal']]){
   await page.goto('/p/tui-frameworks/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    await expect(page.locator('.feature-row').nth(3).locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:helper}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
