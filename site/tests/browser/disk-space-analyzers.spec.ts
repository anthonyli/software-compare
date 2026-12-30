import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.186'}});
test('disk space category and product limits render on desktop and mobile',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/');
  const card=page.locator('a.dir-card[href="/c/disk-space-analyzers/"]');await expect(card).toBeVisible();await card.scrollIntoViewIfNeeded();const cover=card.locator('img');await expect(cover).toBeVisible();await expect.poll(()=>cover.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
  await page.goto('/c/disk-space-analyzers/');const list=page.locator(width===1280?'#matrix':'#card-list');for(const id of ['daisydisk','grandperspective','wiztree','windirstat','ncdu','qdirstat','filelight','baobab','dua-cli','gdu'])await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();
  for(const [id,zh,en] of [['daisydisk','试用不限时间','trial has no time limit'],['grandperspective','不必下载在线文件内容','without downloading online-only contents'],['wiztree','不比较内容','not content'],['qdirstat','不是主项目直接发行','not the main project itself'],['filelight','Windows 稳定安装包来源未核实','a stable Windows installer source is unconfirmed'],['baobab','回退为逻辑大小','falling back to logical size'],['dua-cli','部分共享块不去重','partially shared blocks'],['gdu','清理候选不等于自动删除','Cleanup candidates are not automatic deletion']]){
   await page.goto(`/p/disk-space-analyzers/${id}/`);
   for(const lang of ['zh-CN','en']){await page.locator(`[data-lang="${lang}"]`).click();await expect(page.locator(`.t-${lang==='en'?'en':'zh'}`).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();if(id==='daisydisk')await expect(page.locator(`.t-${lang==='en'?'en':'zh'}`).filter({hasText:lang==='en'?'both require macOS 12 or later':'均要求 macOS 12 或更高'}).first()).toBeVisible();await expect(page.locator('.feature-row')).toHaveCount(9);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  }
 }
 await page.goto('/p/disk-space-analyzers/windirstat/');await expect(page.locator('body')).toContainText('WinDirStat');await page.goto('/p/disk-space-analyzers/ncdu/');await expect(page.locator('body')).toContainText('ncdu');await page.goto('/p/disk-space-analyzers/dua-cli/');await expect(page.locator('body')).toContainText('dua-cli');
});
