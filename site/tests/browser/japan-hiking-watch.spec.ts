import { expect, test } from '@playwright/test';

test('Japan hiking watch support and phone dependencies remain visible in both languages',async({page})=>{
 const entries=[
  ['yamap','手表只显示基础地图','The watch displays only the basic map'],
  ['yamareco','完全脱离手机的操作范围未核实','a completely phone-independent workflow is unconfirmed'],
  ['geographica','手表地图缓存最多 300 MB','The watch caches up to 300 MB of maps']
 ];
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const [id,zh,en] of entries){
   await page.goto('/p/outdoor-navigation/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('.feature-row').filter({hasText:lang==='en'?en:zh}).locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    await expect(page.locator('body')).toContainText('Apple Watch',{useInnerText:true});
    if(id==='yamareco')await expect(page.locator('body')).toContainText('Wear OS',{useInnerText:true});
    if(id==='geographica')await expect(page.locator('body')).toContainText(lang==='en'?'display cache is fixed at 100 MB':'显示缓存容量固定为 100 MB',{useInnerText:true});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
