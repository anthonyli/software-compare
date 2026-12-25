import {test,expect} from '@playwright/test';
test('email client privacy and availability limits render in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/email-clients/');await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['thunderbird','apple-mail','mimestream','spark-mail','microsoft-outlook'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['thunderbird','162.0 新增 Graph 委托共享邮箱','162.0 added delegated shared mailboxes on Graph'],['apple-mail','不使 iCloud Mail 端到端加密','does not make iCloud Mail end-to-end encrypted'],['mimestream','真正未来定时发送未核实','true future scheduled send unverified'],['spark-mail','Triage/Send 仅 Pro','Triage/Send Pro only'],['microsoft-outlook','非微软账号云同步会把邮件、日历、联系人副本同步至微软数据中心','Non-Microsoft cloud sync copies email, calendar and contacts to Microsoft data centers']]){
    await page.goto('/p/email-clients/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
