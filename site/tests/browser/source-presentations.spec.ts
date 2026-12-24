import {test,expect} from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.90'}});
test('source presentations render responsive comparisons and English scope',async({page})=>{for(const width of [1280,390]){await page.setViewportSize({width,height:900});await page.goto('/c/presentation-tools/');const list=page.locator(width===1280?'#matrix':'#card-list');for(const id of ['reveal-js','marp-cli'])await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();await page.locator('[data-lang="en"]').click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}await page.goto('/p/presentation-tools/reveal-js/');await expect(page.locator('body')).toContainText('Slides.com is a separate');await page.goto('/p/presentation-tools/marp-cli/');await expect(page.locator('body')).toContainText('Default PPTX contains pre-rendered');});
test('new presentation tools keep export limitations visible in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});await page.goto('/c/presentation-tools/');const list=page.locator(width===1280?'#matrix':'#card-list');
  for(const id of ['open-artifacts','slidev'])await expect(list.locator(`[data-product-id="${id}"]`)).toBeVisible();
  for(const [id,zh,en] of [['open-artifacts','独立 HTML 是交互播放器，不内置可视化编辑与保存','interactive player without built-in visual editing and saving'],['slidev','字体只引用不嵌入','fonts are referenced, not embedded']]){
   await page.goto(`/p/presentation-tools/${id}/`);
   for(const lang of ['zh-CN','en']){await page.locator(`[data-lang="${lang}"]`).click();await expect(page.locator(`.t-${lang==='en'?'en':'zh'}`).filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();await expect(page.locator('.feature-row')).toHaveCount(4);if(id==='open-artifacts')await expect(page.locator(`.t-${lang==='en'?'en':'zh'}`).filter({hasText:lang==='en'?'online links or placeholders':'在线链接或占位'}).first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  }
 }
});
