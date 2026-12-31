import {test,expect} from '@playwright/test';
test('Infrastructure metrics monitoring shows storage, alerting and edition boundaries bilingually',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/infrastructure-metrics-monitoring/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-infrastructure-metrics-monitoring-notes]')).toContainText(lang==='en'?'not every product covers the whole stack':'并非每款都独立覆盖整套能力',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['prometheus','grafana-oss','zabbix','netdata','checkmk-community','librenms','victoriametrics','beszel'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['prometheus','单个服务器本地存储非分布式高可用数据库','not a distributed HA database'],['grafana-oss','配置数据库不是遥测存储','configuration database is not telemetry storage'],['zabbix','5 天免费试用','5-day trial'],['netdata','NCUL1 非开源','non-open-source NCUL1'],['checkmk-community','750 services','750 services'],['librenms','分布式 poller','distributed pollers'],['victoriametrics','MetricsQL','MetricsQL'],['beszel','480 分钟粒度','480-minute intervals']]){
    await page.goto('/p/infrastructure-metrics-monitoring/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/infrastructure-metrics-monitoring.svg');await expect(page.locator('svg')).toBeVisible();
});
