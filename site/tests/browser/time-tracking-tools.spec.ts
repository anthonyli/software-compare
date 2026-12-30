import {test,expect} from '@playwright/test';
test('time tracking tools show bilingual privacy, free limits and billing boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/time-tracking-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['activitywatch','toggl','clockify','kimai'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['activitywatch','aw-sync 自身不传输网络数据','aw-sync does not transport data across the network itself'],
    ['toggl','每组织每月 30 次，与 Web 端共用','30 per organization per month, shared with the web app'],
    ['clockify','所有者加 4 位活跃成员','owner plus 4 active members'],
    ['kimai','部分高级功能需另购插件','Some advanced features require separate paid plugins'],
   ]){
    await page.goto('/p/time-tracking-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    if(id==='clockify') await expect(page.locator('main').getByText(lang==='en'?'do not authorize personal or household use unrelated to business or profession':'不授权与商业或职业无关的个人或家庭使用',{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
