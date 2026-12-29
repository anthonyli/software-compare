import {test,expect} from '@playwright/test';
test('Desktop image viewer plans and format boundaries render bilingually',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/desktop-image-viewers/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-desktop-image-viewers-notes]')).toContainText(lang==='en'?'Free personal use does not necessarily permit commercial use':'免费个人使用不必然允许商用',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['imageglass','qview','nomacs','picview','faststone-image-viewer','irfanview','pixea'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['imageglass','无需账户或激活','no account or activation'],['nomacs','无 Intel 二进制','no Intel macOS binary'],['picview','Linux 预览','Linux preview'],['faststone-image-viewer','商用 US$34.95','commercial US$34.95'],['irfanview','工作场所或商业使用','Business/workplace use'],['pixea','批量编辑最多 3 张','batch editing up to 3 images']]){
    await page.goto('/p/desktop-image-viewers/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/desktop-image-viewers.svg');await expect(page.locator('svg')).toBeVisible();
});
