import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.220'}});
test('Snagit delay and screenshot library is supported in both languages and widths',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/p/screenshot-tools/snagit/');
  for(const lang of ['en','zh-CN']){
   await page.locator(`[data-lang="${lang}"]`).click();
   for(const index of [3,9]){
    const row=page.locator('.feature-row').nth(index);await expect(row.locator('.feat')).toHaveAttribute('data-zh','支持');
    await expect(row.locator('.feat')).toHaveAttribute('title',lang==='en'?'Yes':'支持');
   }
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
 }
});

test('Snagit trial, revalidation and export limits render in both categories and languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const cat of ['screenshot-tools','screen-recorders']){
   await page.goto('/p/'+cat+'/snagit/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    for(const label of lang==='en'?['15-day full-feature evaluation trial','day 91','Editor export is available for a limited time']:['15 天全功能评估试用无需绑卡','第 91 天需联网验证','编辑器导出只有有限时间']){
     await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:label}).first()).toBeVisible();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
