import {test,expect} from '@playwright/test';
const ids=['nginx-oss','caddy','apache-httpd','haproxy','traefik-proxy','lighttpd','openlitespeed'];
test('HTTP web servers distinguish proxy capabilities and edition limits',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/http-web-servers/');await page.locator('[data-lang="'+lang+'"]').click();
  await expect(page.locator('[data-http-web-servers-notes]')).toContainText(lang==='zh-CN'?'代理不是自动安全边界':'A proxy is not an automatic security boundary');
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+((id==='traefik-proxy'||id==='lighttpd'||id==='apache-httpd')?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['nginx-oss','周期性主动检查模块属于商业订阅','periodic active checks are commercial'],['caddy','不适用于动态 upstream','do not run for dynamic upstreams'],['apache-httpd','2.2 已停止安全更新','2.2 no longer receives security updates'],['haproxy','active-active','active-active'],['traefik-proxy','api.insecure','api.insecure'],['lighttpd','不支持后端 SSL/TLS','no upstream SSL/TLS'],['openlitespeed','WebAdmin 默认关闭','WebAdmin defaults off']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/http-web-servers/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="'+((id==='traefik-proxy'||id==='lighttpd'||id==='apache-httpd')?'verified':'placeholder')+'"]').first()).toBeVisible();
 }
});
