import {test,expect} from '@playwright/test';
test('macOS Screenshot explains the built-in baseline in both languages and widths',async({page})=>{
 await page.setExtraHTTPHeaders({'CF-Connecting-IP':'198.51.100.171'});
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/screenshot-tools/');
  await expect(page.locator(width===1280?'#matrix':'#card-list').locator('[data-product-id="macos-screenshot"]')).toBeVisible();
  await page.goto('/p/screenshot-tools/macos-screenshot/');
  for(const lang of ['zh-CN','en']){
   await page.locator(`[data-lang="${lang}"]`).click();
   const english=lang==='en';
   await expect(page.locator('body')).toContainText('Shift–Command–5',{useInnerText:true});
   await expect(page.locator('.price-panel')).toContainText(english?'reopen the exact copy before sending it':'重新打开实际要发的副本检查',{useInnerText:true});
   await expect(page.locator('.price-panel')).toContainText(english?'Covering or cropping a PDF does not redact its underlying text':'PDF 的覆盖和裁剪不等于删除正文',{useInnerText:true});
   await expect(page.locator('.feature-row').nth(5)).toContainText(english?'separate Preview app':'单独的「预览」App',{useInnerText:true});
   await expect(page.locator('.feature-row').nth(8)).toContainText(english?'does not host images or create cloud share links':'不托管图片或生成云端分享链接',{useInnerText:true});
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
