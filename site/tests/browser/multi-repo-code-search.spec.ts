import {test,expect} from '@playwright/test';
test('multi-repository search displays bilingual current licenses and authorization boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/multi-repo-code-search/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['sourcegraph','zoekt','opengrok','hound'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['sourcegraph','public-snapshot 已归档','Public snapshot archived'],
    ['zoekt','显式应用会移除','applying removes indexed repos'],
    ['opengrok','身份认证由 Servlet 容器或反向代理处理','authentication is handled by servlet container or reverse proxy'],
    ['hound','未纳入 v0.7.1 的源码能力','source features not in v0.7.1'],
   ]){
    await page.goto('/p/multi-repo-code-search/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
