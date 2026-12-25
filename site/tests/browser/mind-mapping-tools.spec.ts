import {test,expect} from '@playwright/test';
test('mind mapping tools show bilingual storage, AI and collaboration boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/mind-mapping-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['xmind','mindnode','freeplane','simplemind'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['xmind','在线导图数量上限不等于本地文件上限','the online map cap is not a local file cap'],
    ['mindnode','Mac MCP 仅本地 stdio，默认只读','Mac MCP uses local stdio, read-only by default'],
    ['freeplane','MCP 默认关闭，仅回环地址且需要 token','MCP disabled by default, loopback only and token required'],
    ['simplemind','不支持实时多人编辑','No real-time multi-user editing'],
   ]){
    await page.goto('/p/mind-mapping-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
