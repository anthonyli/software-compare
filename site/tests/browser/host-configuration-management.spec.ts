import {test,expect} from '@playwright/test';
const ids=['ansible','salt','puppet','openvox','chef-infra-client','cfengine','rudder'];
test('configuration management shows license, agent and support boundaries in both views',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/host-configuration-management/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-host-configuration-management-notes]')).toContainText(lang==='zh-CN'?'无常驻 Agent 不等于':'Agentless does not mean');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(['salt','puppet','openvox'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['ansible','不支持原生 Windows 控制端','No native Windows control node'],['salt','一次性的旧 STS','one-time maintenance of an old STS'],['puppet','不能用于生产','not production'],['openvox','独立版本','release independently'],['chef-infra-client','源码 Apache-2.0 授权不是官方二进制免费商用','Apache-2.0 source does not make official binaries free'],['cfengine','不推荐生产使用','not recommended for production'],['rudder','Windows agent 需订阅','Windows agents require a subscription']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/host-configuration-management/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="'+(['salt','puppet','openvox'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();
 }
});
