import {test,expect} from '@playwright/test';
test('monitoring and status pages preserve bilingual limits',async({page},testInfo)=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/uptime-monitoring/');
   await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-uptime-monitoring-notes]')).toContainText(lang==='en'?'Free 10 and three uptime checks':'Free 10 项和 3 项',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['uptime-kuma','uptimerobot','better-stack-uptime','openstatus','statuscake'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['uptime-kuma','缓存约 5 分钟','cache approximately five minutes'],
    ['uptimerobot','比 Free 项数少','fewer than Free'],
    ['better-stack-uptime','商业 Free 资格未确认','commercial Free eligibility unconfirmed'],
    ['openstatus','第二个会被拒绝','second refused'],
    ['statuscake','独立 StatusCake Pages','Separate StatusCake Pages']
   ]){
    await page.goto('/p/uptime-monitoring/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    if(id==='statuscake'){
      await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?'Public sources conflict':'公开资料存在差异'}).first()).toBeVisible();
      await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?'244.92/year':'244.92/年'}).first()).toBeVisible();
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/uptime-monitoring.svg');await expect(page.locator('svg')).toBeVisible();
 await testInfo.attach('uptime-monitoring-cover',{body:await page.screenshot(),contentType:'image/png'});
});
