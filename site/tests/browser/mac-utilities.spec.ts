import { test, expect } from '@playwright/test';

test('Mac utilities has a homepage entry and four distinct desktop rows', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await expect(page.locator('a[href="/c/mac-utilities/"]').first()).toBeAttached();
  await page.goto('/c/mac-utilities/');
  await expect(page.locator('h1')).toContainText('Mac 实用工具');
  const table = page.locator('#matrix');
  for (const name of ['AltTab', 'Ice', 'Hidden Bar', 'Stats']) {
    await expect(table.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await page.locator('[data-lang="en"]').click();
  await expect(table.locator('thead')).toContainText('Switch individual windows');
  await table.getByRole('link', { name: 'Hidden Bar', exact: true }).click();
  await expect(page).toHaveURL(/\/p\/mac-utilities\/hidden-bar\/$/);
  await expect(page.getByText(/The App Store build cannot hide icons on macOS 27/).first()).toBeVisible();
});

test('Mac utilities is readable as cards on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/c/mac-utilities/');
  const cards = page.locator('#card-list');
  await expect(cards).toBeVisible();
  await expect(cards.getByRole('link', { name: 'Stats', exact: true })).toBeVisible();
  await expect(cards.getByRole('link', { name: 'AltTab', exact: true })).toBeVisible();
});

test('Thaw distinguishes platform releases, permission scope and optional monitoring', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/p/mac-utilities/thaw/');
    for (const [lang, cls, legacy, prerelease] of [
      ['zh-CN', 'zh', 'macOS 14 可用旧版 1.2.0', 'macOS 15 的 2.2 仍为预发行；macOS 26 用稳定版 2.1.0；macOS 27 用稳定版 3.0.2'],
      ['en', 'en', 'macOS 14 can use the legacy 1.2.0 release', 'Thaw 2.2 for macOS 15 remains a prerelease; macOS 26 uses stable 2.1.0; macOS 27 uses stable 3.0.2'],
    ]) {
      await page.locator(`[data-lang="${lang}"]`).click();
      const limits = page.locator(`.price-panel > .mt-5 p .t-${cls}`);
      await expect(limits).toBeVisible();
      await expect(limits).toContainText(legacy);
      await expect(limits).toContainText(prerelease);
      await expect(limits).toContainText('System & App Protection Override');
      await expect(limits).toContainText(lang === 'zh-CN' ? '屏幕录制可选' : 'Screen Recording is optional');
      const sources = page.locator('.sources-details');
      if (await sources.getAttribute('open') === null) await sources.locator('summary').click();
      await expect(sources.locator('a[href="https://github.com/thaw-app/Thaw/releases/tag/1.2.0"]')).toBeVisible();
      await expect(sources.locator('a[href="https://www.getthaw.app/changelog/3.0.2"]')).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('OnlySwitch separates macOS 27 icon permissions from monitoring', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/p/mac-utilities/onlyswitch/');
  await page.locator('[data-lang="zh-CN"]').click();
  await expect(page.getByText('macOS 27 第一次折叠会请求辅助功能授权', {exact:false}).filter({visible:true}).first()).toBeVisible();
  await page.locator('[data-lang="en"]').click();
  await expect(page.getByText('the first collapse requests Accessibility access', {exact:false}).filter({visible:true}).first()).toBeVisible();
  await expect(page.getByText('System Monitor shows CPU, GPU, memory, disk, and network usage', {exact:false}).filter({visible:true}).first()).toBeVisible();
});

test('Mac task filters and free-only options work in both views without changing original routes', async ({page})=>{
  await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
  for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
    await page.setViewportSize({width,height:900});
    await page.goto('/c/mac-utilities/');
    const rows=page.locator(scope+' [data-product-id]');
    await expect(rows.filter({visible:true})).toHaveCount(10);
    await expect(page.locator('[data-mac-utility-guide]')).toContainText('按用途找 Mac 工具');
    const related=page.locator('[data-mac-utility-related]');
    for(const slug of ['mac-window-layouts','hardware-system-monitors','mac-display-controls','mac-keep-awake','mac-battery-tools','mac-app-updaters','finder-file-moves','batch-file-renamers']){
      await expect(related.locator('a[href="/c/'+slug+'/"]')).toBeAttached();
    }
    await page.locator('[data-lang="en"]').click();
    await expect(page.locator('[data-mac-utility-guide]')).toContainText('Find Mac utilities by task');
    if(width===390)await page.locator('[data-drawer-open]').click();
    const menu=page.locator('[data-filter-menu]').filter({has:page.locator('input[name="utilityTask"]')});
    const choose=async (value:string)=>{
      await menu.locator('[data-fmenu-btn]').click();
      await menu.locator('[data-value="'+value+'"]').click();
    };
    const visible=rows.filter({visible:true});
    await choose('window');
    await expect(visible).toHaveCount(1);
    await expect(visible.first()).toHaveAttribute('data-product-id','alttab');
    await choose('menu');
    await expect(visible).toHaveCount(6);
    await expect(page.locator(scope+' [data-product-id="onlyswitch"]:visible')).toHaveCount(1);
    const free=page.locator('label.filter-chip').filter({has:page.locator('input[name="free"]')});
    await free.click();
    await expect(visible).toHaveCount(4);
    await choose('monitor');
    await expect(visible).toHaveCount(4);
    await expect(page.locator(scope+' [data-product-id="thaw"]:visible')).toHaveCount(1);
    await expect(page.locator(scope+' [data-product-id="onlyswitch"]:visible')).toHaveCount(1);
    await choose('');
    await expect(visible).toHaveCount(7);
    await free.click();
    await expect(visible).toHaveCount(10);
    await choose('menu');
    const oss=page.locator('label.filter-chip').filter({has:page.locator('input[name="oss"]')});
    await oss.click();
    await expect(visible).toHaveCount(4);
    if(width===390)await page.keyboard.press('Escape');
    await page.locator('[data-view="'+(width===390?'table':'cards')+'"]').click();
    const other=page.locator((width===390?'#matrix':'#card-list')+' [data-product-id]:visible');
    await expect(other).toHaveCount(4);
    // Reuse the form reset contract and confirm it resets both views.
    await page.locator('#filters').evaluate((form:HTMLFormElement)=>form.reset());
    await expect(menu.locator('input[name="utilityTask"]')).toHaveValue('');
    await expect(other).toHaveCount(10);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});
