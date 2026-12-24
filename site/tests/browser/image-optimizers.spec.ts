import {test,expect} from '@playwright/test';
test('image optimizers show telemetry and in-place file handling in both languages',async({page})=>{
 for(const width of [1280,390]){await page.setViewportSize({width,height:900});
  for(const [id,zh,en] of [['caesium','选项可能包含输出目录与后缀','settings can include the output directory and suffix'],['imageoptim','会覆盖文件','overwrites files']]){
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
