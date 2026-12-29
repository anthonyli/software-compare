import {test,expect} from '@playwright/test';
const ids=['pip','uv','poetry','pdm','pipenv','conda','pixi','pipx'];
test('Python package managers distinguish project locks, interpreter installation and channel terms',async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const)for(const lang of ['zh-CN','en']){
  await page.setViewportSize({width,height:900});await page.goto('/c/python-package-managers/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);
  const activeNote=page.locator('[data-python-package-managers-notes] '+(lang==='zh-CN'?'.t-zh':'.t-en'));await expect(activeNote).toBeVisible();await expect(activeNote).toContainText(lang==='zh-CN'?'Conda 开源 CLI 与 Anaconda 商业资源授权不同':'Conda open-source CLI is distinct from Anaconda commercial resources',{useInnerText:true});
  for(const id of ids){const row=page.locator(scope+' [data-product-id="'+id+'"]');await expect(row).toBeVisible();await expect(row.locator('[data-product-logo="'+(['pdm','pipx','pipenv'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 for(const [id,zh,en] of [['pip','仍是实验功能','experimental pylock.toml'],['uv','内容寻址缓存','content-addressed caching'],['poetry','仍标记实验性','remains experimental'],['pdm','PEP 751 pylock 格式当前仍标记实验性','PEP 751 pylock remains marked experimental'],['pipenv','pyenv 或 asdf','pyenv or asdf'],['conda','不超过 200','at most 200'],['pixi','0.87.0 修正 v7','0.87.0 fixes a v7'],['pipx','默认 never','defaults to never']])for(const lang of ['zh-CN','en']){
  await page.goto('/p/python-package-managers/'+id+'/');await page.locator('[data-lang="'+lang+'"]').click();await expect(page.locator('html')).toHaveAttribute('lang',lang);const activeText=page.locator('main '+(lang==='zh-CN'?'.t-zh':'.t-en')+':visible').filter({hasText:lang==='zh-CN'?zh:en}).first();await expect(activeText).toBeVisible();await expect(activeText).toContainText(lang==='zh-CN'?zh:en,{useInnerText:true});await expect(page.locator('.detail-hero [data-product-logo="'+(['pdm','pipx','pipenv'].includes(id)?'verified':'placeholder')+'"]').first()).toBeVisible();
 }
});
