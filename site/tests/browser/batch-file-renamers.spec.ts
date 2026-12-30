import {test,expect} from '@playwright/test';
test('batch file renamers compare licensing and actual file undo in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/batch-file-renamers/');
  const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   for(const id of ['advanced-renamer','bulk-rename-utility','transnomino','a-better-finder-rename','name-mangler','ant-renamer','krename'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(page.locator('[data-batch-file-renamers-notes] a[href="/c/duplicate-file-finders/"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
 for(const [id,zh,en] of [['advanced-renamer','10,000','10,000'],['bulk-rename-utility','US$92.95','US$92.95'],['transnomino','不把规则编辑撤销当文件撤销','rule-edit undo is not file undo'],['a-better-finder-rename','没有一次点击撤销已执行改名','no one-click undo of completed file renames'],['name-mangler','可恢复最后一次改名','Revert last action'],['ant-renamer','仅可撤销最后一次操作','One-level undo of last operation'],['krename','GPL_V3','GPL_V3']]){
  await page.goto('/p/batch-file-renamers/'+id+'/');
  for(const lang of ['zh-CN','en']){
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});
