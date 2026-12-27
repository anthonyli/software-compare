import {test,expect} from '@playwright/test';
const rows=[['homepage-dashboard','v2 起可启用密码或 OIDC','Password or OIDC authentication is available from v2'],['homarr','用户选择后再创建入口','creates entries after user selection'],['dashy','仅客户端登录不足以保护公开实例','client-only login is insufficient for a public instance'],['heimdall-dashboard','JSON 或含图标 ZIP','JSON or ZIP with icons'],['homer-dashboard','API 密钥可能暴露','API keys may be exposed'],['glance-dashboard','API 限额约束','API limits']] as const;
test('Self-hosted service dashboard matrix and cards retain fallback and access boundaries',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/self-hosted-dashboards/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('[data-self-hosted-dashboard-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'))).toBeVisible();
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
for(const [id,zh,en] of rows)test('Self-hosted dashboard boundary bilingual: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/self-hosted-dashboards/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
