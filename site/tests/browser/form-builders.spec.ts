import {test,expect} from '@playwright/test';
test('six form tools show distinct response and storage boundaries, plus exact Tally mark',async({page})=>{
 const rows=[
 ['tally-forms','并非每月 50,000 条硬自动关闭','not an automatic hard stop at 50,000/month'],
 ['google-forms','500,000 条响应限制，非每月额度','500,000 responses/form, not monthly quotas'],
 ['typeform','所有表单合计每月 10 次响应','10 responses/month across all forms'],
 ['fillout','官网 FAQ 超过月限仍收集响应','forms keep collecting above quota'],
 ['jotform','删除最旧响应','new submissions delete oldest'],
 ['heyform','历史宣传的 250/月免费不是现价','historical 250/month free marketing not current pricing']
 ] as const;
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/form-builders/');await page.locator('[data-lang="'+lang+'"]').click();
   for(const [id] of rows)await expect(page.locator(scope+' [data-product-id="'+id+'"]')).toBeVisible();
   const img=page.locator(scope+' [data-product-id="tally-forms"] [data-product-logo="verified"] img');await img.scrollIntoViewIfNeeded();await expect(img).toHaveAttribute('src','/product-logos/tally-forms.webp');await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBe(96);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of rows){await page.goto('/p/form-builders/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main .t-'+(lang==='en'?'en':'zh')).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
  }
 }
});
