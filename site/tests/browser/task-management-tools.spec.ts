import {test,expect} from '@playwright/test';
test('task management category renders bilingual plan and MCP boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/task-management-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['todoist','ticktick','things-3','vikunja'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['todoist','每月共享 10 次会话','share 10 monthly sessions'],['ticktick','未核实 MCP 免费权益','Free-tier MCP entitlement'],['things-3','云 MCP 为写入用途','Cloud MCP write-only'],['vikunja','私测尚未开始计费','private beta billing not started']]){
    await page.goto('/p/task-management-tools/'+id+'/'); await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
