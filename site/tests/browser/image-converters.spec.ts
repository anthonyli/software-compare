import {test,expect} from '@playwright/test';
test('image converter license and telemetry notices render in both languages',async({page})=>{
 for(const width of [1280,390]){await page.setViewportSize({width,height:900});
  for(const [id,zh,en] of [['xnconvert','公司使用需购买许可','Company use requires a license'],['squoosh','压缩前后文件大小','before/after file sizes']]){
   await page.goto('/p/converters/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    await expect(page.locator('.feature-row')).toHaveCount(10);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
