import {test,expect} from '@playwright/test';
test('Font managers expose licensing, OS and offline limits with exact and default icons',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/font-management-tools/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-font-management-notes]')).toContainText(lang==='en'?'License metadata is not a compliance determination':'字体授权元数据也不等于合规判断',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['fontbase','rightfont','typeface-font-manager','apple-font-book','font-manager-gtk','maintype'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   await expect(list.locator('[data-product-id="maintype"] [data-product-logo="verified"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['fontbase','不同步字体文件','collection sync transfers metadata'],['rightfont','30 天到期须更新','expires 30 days after release'],['typeface-font-manager','许可不可互换','licenses are not interchangeable'],['apple-font-book','系统保护字体不能停用或删除','Protected system fonts cannot be disabled or removed'],['font-manager-gtk','不适用于独立字体文件','not separate font files'],['maintype','离线最多 90 天','up to 90 days offline']]){
    await page.goto('/p/font-management-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/font-management-tools.svg');await expect(page.locator('svg')).toBeVisible();
});
