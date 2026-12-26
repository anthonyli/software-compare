import {test,expect} from '@playwright/test';
const ids=['mineru','docling','marker-pdf','unstructured','llamaparse'];
for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en'])test(`RAG document parsers ${width} ${lang}`,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));await page.setViewportSize({width,height:900});await page.goto('/c/rag-document-parsers/');
 await page.locator(`[data-lang="${lang}"]`).click();await expect(page.locator('[data-rag-document-parsers-notes]')).toContainText(lang==='zh-CN'?'自建软件、模型权重许可证':'Self-hosted software, model-weight licenses');
 for(const id of ids){const row=page.locator(`${scope} [data-product-id="${id}"]`);await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="placeholder"]').first()).toBeVisible()}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 for(const [id,zh,en] of [['mineru','月活超过 1 亿','100 million monthly active users'],['docling','公式增强默认关闭','Formula enrichment defaults off'],['marker-pdf','竞争产品用途','competing products are excluded'],['unstructured','一次性 US$150','one-time US$150 credit'],['llamaparse','10,000/3,333/1,000/400','10,000/3,333/1,000/400']]){await page.goto(`/p/rag-document-parsers/${id}/`);await expect(page.locator('main')).toContainText(lang==='zh-CN'?zh:en);await expect(page.locator('.detail-hero [data-product-logo="placeholder"]')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}
});
