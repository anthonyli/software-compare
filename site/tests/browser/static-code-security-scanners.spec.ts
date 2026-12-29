import {test,expect} from '@playwright/test';
test('SAST shows local, cloud, licensing and analysis boundaries bilingually',async({page})=>{
 const slug='static-code-security-scanners';
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  for(const lang of ['zh-CN','en']){
   await page.goto('/c/'+slug+'/');await page.locator('[data-lang="'+lang+'"]').click();
   await expect(page.locator('[data-static-code-security-scanners-notes]')).toContainText(lang==='en'?'not dependency vulnerability scanning':'不替代依赖漏洞扫描',{useInnerText:true});
   const list=page.locator(width===1280?'#matrix':'#card-list');
   for(const id of ['semgrep-ce','github-codeql','sonarqube-community-build','bandit-python','gosec','brakeman'])await expect(list.locator('[data-product-id="'+id+'"]')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   for(const [id,zh,en] of [['semgrep-ce','10 仓库/10 贡献者','10 repositories and 10 contributors'],['github-codeql','自动化分析/CI/CD 数据库生成限','free automated analysis/CI/CD database generation is limited'],['sonarqube-community-build','捆绑分析器 SSALv1','bundled analyzers use SSALv1'],['bandit-python','sarif extras','sarif extras'],['gosec','可选 AI 修复','Optional AI fixes'],['brakeman','自己的软件列为非 Commercial Use','own software is listed as non-Commercial Use']]){
    await page.goto('/p/'+slug+'/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();
    await expect(page.locator(lang==='en'?'.t-en':'.t-zh').filter({hasText:lang==='en'?en:zh}).first()).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   }
  }
 }
 await page.goto('/categories/'+slug+'.svg');await expect(page.locator('svg')).toBeVisible();
});
