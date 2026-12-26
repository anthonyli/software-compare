import {test,expect} from '@playwright/test';
const ids=['asciinema','charm-vhs','terminalizer','t-rec','termtosvg'];
test('terminal recording distinguishes playback, scripts and stable platforms',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/terminal-recording-tools/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-terminal-recording-notes]')).toContainText(lang==='zh-CN'?'事件回放与重新执行命令不同':'Playback is not command re-execution');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['asciinema','7 天后删除','deleted 7 days after upload'],['charm-vhs','不再依赖 ttyd 或 Chrome','without ttyd or Chrome'],['terminalizer','generate 命令源码明确尚未实现','generate command source explicitly says it is unimplemented'],['t-rec','0.9.0 预览版本','0.9.0 previews'],['termtosvg','2020-06-16 已归档','Archived read-only on 2020-06-16']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/terminal-recording-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="placeholder"]')).toBeVisible();
 }
});
