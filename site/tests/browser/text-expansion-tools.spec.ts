import {test,expect} from '@playwright/test';
test('text expansion comparison displays actual limits and platform boundaries in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/text-expansion-tools/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['espanso','textexpander','typinator','atext','text-blaze','phraseexpress'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-text-expansion-tools-notes] a[href="/c/clipboard-managers/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [['espanso','Wayland 仍为实验支持','Wayland is experimental'],['textexpander','5 个活跃，每两周可替换 1 个','swap one every two weeks'],['typinator','工作或公司使用需要 Business','professional use requires Business'],['atext','到期不自动续扣','expires without automatic charge'],['text-blaze','每天可试用 5 次','five times total daily'],['phraseexpress','12 个月更新','12-month maintenance']]){
  await page.goto('/p/text-expansion-tools/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
