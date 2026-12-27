import {test,expect} from '@playwright/test';
const rows=[['amazon-lightsail','入站与出站都消耗实例配额','Both ingress and egress consume allowance'],['amazon-ec2','EBS、Elastic IP 等保留资源仍付费','retained EBS and Elastic IP remain billable'],['digitalocean-droplets','未选择一并删除的快照、卷仍收费','snapshots and volumes not selected for deletion remain billable'],['hetzner-cloud','流量提醒不是硬上限','alerts not hard caps'],['vultr-cloud-compute','停止实例仍预留 CPU','Stopped instance still reserves CPU'],['akamai-linode','额外 IPv4 按实际小时无月上限','additional IPv4 actual hours uncapped']];
test('VPS billing and retention boundaries are visible in each language',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const) for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/overseas-vps/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const note=page.locator('[data-overseas-vps-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'));await expect(note).toBeVisible();await expect(note).toContainText(lang==='zh-CN'?'关机不是删除':'Powering off is not deleting',{useInnerText:true});
  for(const [id] of rows){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of rows) for(const lang of ['zh-CN','en']){
  await page.goto('/p/overseas-vps/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const active=page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first();await expect(active).toBeVisible();
 }
});

const additional=[['oracle-cloud-compute','持续 7 天可能被回收','may be reclaimed after seven days'],['google-compute-engine','1 小时/月/账户','1 hour/month/account'],['azure-virtual-machines','Stopped (Allocated)','Stopped (Allocated)'],['ovhcloud-vps','默认自动续费','auto-renewal is default'],['alibaba-cloud-simple-application-server','旧套餐','fixed-transfer plans as legacy'],['tencent-cloud-lighthouse','10 或 20','cap 10 or 20']];
test('new VPS providers use the same responsive catalog and verified fallback logo',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){await page.setViewportSize({width,height:900});await page.goto('/c/overseas-vps/');for(const [id] of additional){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible();}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
});
for(const [id,zh,en] of additional)test('VPS billing detail is bilingual for '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.goto('/p/overseas-vps/'+id+'/');
 for(const lang of ['zh-CN','en']){await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first()).toBeVisible();}
});
