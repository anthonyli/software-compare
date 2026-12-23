import { test,expect } from '@playwright/test';
test.use({extraHTTPHeaders:{'CF-Connecting-IP':'192.0.2.182'}});
test('Codex CLI and Kilo Code show billing and privacy boundaries in both languages',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/c/ai-coding/');
  for(const id of ['codex-cli','kilo-code']){
   await expect(page.locator(width===1280?'#matrix':'#card-list').locator('[data-product-id="'+id+'"]')).toBeVisible();
  }
  for(const id of ['codex-cli','kilo-code']){
   await page.goto('/p/ai-coding/'+id+'/');
   for(const lang of ['zh-CN','en']){
    await page.locator('[data-lang="'+lang+'"]').click();
    const active=lang==='en'?'en':'zh';
    const features=page.locator('.feature-row');
    await expect(features).toHaveCount(5);
    await expect(features.nth(2).locator('p .t-'+active)).toContainText(lang==='en'?'Ollama and LM Studio':'Ollama 与 LM Studio');
    const limitText=id==='codex-cli'?(lang==='en'?'Free and Go include limited Codex, not Codex Cloud':'均不含 Codex Cloud'):(lang==='en'?'Exhaustion returns HTTP 429':'达到限额返回 429');
    await expect(page.locator('p .t-'+active).filter({hasText:limitText})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
});
