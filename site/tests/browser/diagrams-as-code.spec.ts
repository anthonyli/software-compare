import {test,expect} from '@playwright/test';
test('diagram-as-code category with bilingual version and format boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/diagrams-as-code/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['mermaid','d2-diagram','plantuml','graphviz'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['mermaid','当前 npm latest 12.2.0','current npm latest 12.2.0'],
    ['d2-diagram','TALA 布局已开源并内置','TALA open-sourced and bundled'],
    ['plantuml','不是同一个完整 JAR 自动适用任选许可证','not an identical full JAR with arbitrary license choice'],
    ['graphviz','当前正式','newest stable']
   ]){
    await page.goto('/p/diagrams-as-code/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:id==='graphviz'?'最新正式 16.1.3':zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/diagrams-as-code.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('diagrams-as-code-cover',{body:await page.screenshot(),contentType:'image/png'});
});
