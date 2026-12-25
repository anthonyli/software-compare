import {test,expect} from '@playwright/test';
test('API quality tools display bilingual license and usage boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/api-spec-quality/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['spectral','redocly-cli','vacuum-api-linter','oasdiff'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['spectral','Docker 镜像启动匿名版本/平台统计','Docker sends an anonymous version/platform startup ping'],
    ['redocly-cli','diff 为实验性，OpenAPI 3.x','Experimental diff has compatibility rules'],
    ['vacuum-api-linter','doctor v0.0.91 为 Apache-2.0','doctor v0.0.91 is Apache-2.0'],
    ['oasdiff','严重级别固定，不是 Spectral 式自定义风格检查','fixed severity, not Spectral-style customizable style lint'],
   ]){
    await page.goto('/p/api-spec-quality/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
