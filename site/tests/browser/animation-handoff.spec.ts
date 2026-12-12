import {test,expect} from '@playwright/test';

test('animation handoff choices are readable and scoped to the 2D category',async({page})=>{
 await page.setExtraHTTPHeaders({'CF-Connecting-IP':'198.51.100.173'});
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/animation-2d/');
  const guide=page.locator('[data-animation-handoff]');
  await expect(guide).toBeVisible();
  await expect(guide.locator('li')).toHaveCount(3);
  for (const lang of ['zh-CN','en']){
   await page.locator(`[data-lang="${lang}"]`).click();
   const en=lang==='en';
   await expect(guide.locator('li').nth(0)).toContainText(en?'try animated SVG':'先试动画 SVG',{useInnerText:true});
   await expect(guide.locator('li').nth(1)).toContainText(en?'not standalone HTML':'不是独立 HTML',{useInnerText:true});
   await expect(guide.locator('li').nth(2)).toContainText(en?'Verify playback and editing separately':'分别验证能播放和能编辑',{useInnerText:true});
  }
  await expect(guide.locator('a')).toHaveCount(4);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto('/c/animation-3d/');
 await expect(page.locator('[data-animation-handoff]')).toHaveCount(0);
});
