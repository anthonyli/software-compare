import {test,expect} from '@playwright/test';
test('secret leak prevention shows scope, pricing and local/cloud boundaries bilingually',async({page})=>{
 const slug='developer-secret-scanners';
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/'+slug+'/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-developer-secret-scanners-notes]')).toContainText(lang==='en'?'owned or explicitly authorized code':'自有或获授权代码',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['gitleaks','trufflehog','yelp-detect-secrets','gitguardian-ggshield','github-secret-protection'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['gitleaks','组织仓库需免费许可证','requires a free license for organization repositories'],['trufflehog','默认凭据有效性验证可能联系提供商','Credential verification can contact providers by default'],['yelp-detect-secrets','不是完整历史扫描器','not a full history scanner'],['gitguardian-ggshield','扫描内容会发往 GitGuardian','transmits scan content to GitGuardian'],['github-secret-protection','近 90 天推送提交','commits pushed in the last 90 days']]){
    await page.goto('/p/'+slug+'/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/'+slug+'.svg');await expect(page.locator('svg')).toBeVisible();
});
