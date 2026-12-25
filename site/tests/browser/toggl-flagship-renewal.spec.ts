import {test,expect} from '@playwright/test';
test('Toggl flagship renewal and migration boundaries are visible in both languages',async({page})=>{
 await page.route('**/api/votes?*',route=>route.fulfill({json:{votes:[]}}));
 for(const width of [1280,390]){await page.setViewportSize({width,height:900});for(const lang of ['zh-CN','en']){await page.goto('/p/time-tracking-tools/toggl/');await page.locator('[data-lang="'+lang+'"]').click();const scope=page.locator('main .t-'+(lang==='en'?'en':'zh'));for(const marker of lang==='en'?['core plan prices increase around 10% from Feb 1, 2027','last-write-wins and propagates deletions','first renewal on or after that date']:['2027-02-01 起主要套餐调价约 10%','后写覆盖并传播删除','首次自该日或之后续订时涨价'])await expect(scope.filter({hasText:marker}).first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)}}
});
