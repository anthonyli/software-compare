import {test,expect} from '@playwright/test';
test('calendar tools render bilingual booking, MCP and data boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/calendar-management-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['google-calendar','apple-calendar','fantastical','morgen'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['google-calendar','每项目每产品每天 5000 请求','5,000 requests per day, per project, per product'],['apple-calendar','iCloud Calendar 也无端到端加密','does not give iCloud Calendar end-to-end encryption'],['fantastical','关闭规则不删除既有副本','existing copies remain in the destination calendar'],['morgen','外部 Todoist/Notion 等任务仅只读','external Todoist/Notion task apps read-only']]){
    await page.goto('/p/calendar-management-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    if(id==='morgen')await expect(page.locator('main').getByText(lang==='en'?'whether disabling removes existing copies is unverified':'停用后是否删除既有副本未核实',{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
