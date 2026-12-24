import {test,expect} from '@playwright/test';
test('documentation generators preserve bilingual search and version boundaries',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/documentation-site-generators/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['docusaurus','vitepress','starlight','mkdocs-material','zensical'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['docusaurus','第三方本地搜索插件','third-party local search plugin'],
    ['vitepress','2.0.0-alpha.21 属 next','2.0.0-alpha.21 is next/prerelease'],
    ['starlight','生态插件 starlight-versions','starlight-versions is an ecosystem plugin'],
    ['mkdocs-material','2027-05-05','2027-05-05'],
    ['zensical','静默忽略','silently ignored']
   ]){
    await page.goto('/p/documentation-site-generators/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/documentation-site-generators.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('documentation-site-generators-cover',{body:await page.screenshot(),contentType:'image/png'});
});
