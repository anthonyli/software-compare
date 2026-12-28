import {test,expect} from '@playwright/test';
test('Website change monitoring displays local versus hosted limits',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/website-change-monitoring/');
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-website-change-monitoring-notes]')).toContainText(lang==='en'?'Page count differs from monthly checks':'监控页面数不等于每月检查次数',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['changedetection-io','distill-web-monitor','visualping','urlwatch','website-watcher'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['changedetection-io','而非每月 5,000 次检查','not 5,000 monthly checks'],['visualping','达到检查额度后暂停','monitoring pauses when checks are exhausted'],['website-watcher','Personal 仅非商用','Paid Personal is non-commercial only']]){
    await page.goto('/p/website-change-monitoring/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/website-change-monitoring.svg');await expect(page.locator('svg')).toBeVisible();
});
