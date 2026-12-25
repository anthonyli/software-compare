import {test,expect} from '@playwright/test';
test('performance testing tools show bilingual browser and pricing boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/performance-test-tools/');
   await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['grafana-k6','apache-jmeter','locust','artillery'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [
    ['grafana-k6','浏览器 VU 按协议 VU 的 10 倍计费','browser VUs billed at 10x protocol VUs'],
    ['apache-jmeter','JMeter 不是浏览器','JMeter is not a browser'],
    ['locust','依赖 fork 的多进程','fork-based multiprocessing'],
    ['artillery','商业或生产用途需商业许可','commercial or production use requires commercial licensing'],
   ]){
    await page.goto('/p/performance-test-tools/'+id+'/');
    await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
