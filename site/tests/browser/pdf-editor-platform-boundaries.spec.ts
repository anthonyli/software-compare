// SPDX-License-Identifier: Apache-2.0
import { test, expect } from '@playwright/test';
for(const [id,zh,en] of [
 ['pdf-expert','Mac 免费打开、阅读、打印','Free Mac opens, reads and prints'],
 ['pdf-xchange-editor','高级 OCR 首次安装后试用 14 天','Enhanced OCR has a 14-day trial'],
 ['updf','OCR 共 5 次，转换 2 文件/天','OCR 5 total uses, conversion 2 files/day'],
 ['apple-preview','不能编辑 PDF 原文','Cannot edit original PDF text']
]){
 test(`${id} PDF workflow and free-tier details show in both languages`,async ({page})=>{
  for(const width of [1280,390]){
   await page.setViewportSize({width,height:900}); await page.goto('/p/pdf-tools/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main .t-'+(lang==='en'?'en':'zh')).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 });
}
for(const id of ['pdf-expert','pdf-xchange-editor']){
 test(`${id} official product logo renders locally`,async({page})=>{
  await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
  for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
   await page.setViewportSize({width,height:900});await page.goto('/c/pdf-tools/');
   const img=page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"] img`);
   await img.scrollIntoViewIfNeeded();await expect(img).toHaveAttribute('src','/product-logos/'+id+'.webp');
   await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBe(96);
  }
  await page.goto('/p/pdf-tools/'+id+'/');const img=page.locator('.detail-hero [data-product-logo="verified"] img');
  await expect(img).toHaveAttribute('src','/product-logos/'+id+'.webp');
  await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBe(96);
 });
}
