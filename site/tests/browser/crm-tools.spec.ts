import {test,expect} from '@playwright/test';
test('CRM details render license, usage, and pricing boundaries in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/crm-tools/');await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['hubspot-crm','zoho-crm','twenty-crm','espocrm'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['hubspot-crm','按最高已购层级全账号每月共享，不叠加、不结转','monthly credits shared according to highest purchased tier, not additive or rolled over'],['zoho-crm','每组织滚动 24 小时 5,000 credits','5,000 credits/org rolling 24 hours'],['twenty-crm','明确标记 Enterprise 的文件需商业协议与相应订阅','explicitly marked Enterprise files require commercial agreement and valid subscription'],['espocrm','当前仅支持 MCP 2026-07-28 版本','currently only protocol 2026-07-28']]){
    await page.goto('/p/crm-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
