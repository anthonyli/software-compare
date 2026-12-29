import {test,expect} from '@playwright/test';
test('SBOM generation and management exposes formats and boundaries at desktop and mobile widths',async({page})=>{
 const slug='sbom-tools';
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/'+slug+'/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-sbom-tools-notes]')).toContainText(lang==='en'?'not proof of security':'不是安全证明',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['syft-sbom','cdxgen-sbom','microsoft-sbom-tool','cyclonedx-cli','spdx-tools-python','dependency-track'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['syft-sbom','信息损失风险','can lose information'],['cdxgen-sbom','项目自身构建代码','Project build code may not be covered'],['microsoft-sbom-tool','ClearlyDefined API','ClearlyDefined API'],['cyclonedx-cli','1.0 到 1.7','1.0 through 1.7'],['spdx-tools-python','只支持写而不支持读取 3.0','writing but not reading 3.0'],['dependency-track','内部镜像数据源','internal mirrored data sources']]){
    await page.goto('/p/'+slug+'/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/'+slug+'.svg');await expect(page.locator('svg')).toBeVisible();
});
