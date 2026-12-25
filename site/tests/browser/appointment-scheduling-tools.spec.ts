import {test,expect} from '@playwright/test';
test('appointment tools render bilingual pricing, license and API boundaries',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/appointment-scheduling-tools/');await page.locator('[data-lang="'+lang+'"]').click();
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['cal-com','cal-diy','calendly','tidycal'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['cal-com','2026-04-14 商业 Cal.com 转为闭源','Commercial Cal.com moved closed-source Apr 14, 2026'],['cal-diy','这是供应商使用建议而非 MIT 许可证禁止商用','this is a vendor recommendation, not an MIT license prohibition on commerce'],['calendly','免费/试用 API 创建预约每用户每天 5 次','Free/trial API creates 5 bookings per user per day'],['tidycal','API 付费类型仅在优惠券抵至零时可预约','API can book a paid type only with a coupon bringing price to zero']]){
    await page.goto('/p/appointment-scheduling-tools/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator('main').getByText(lang==='en'?en:zh,{exact:false}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
