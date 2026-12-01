import { test, expect, type Page, type Locator } from '@playwright/test';

// Temporary diagnostic only. Never merge this file.
test.use({ trace: 'off', extraHTTPHeaders: { 'CF-Connecting-IP': '198.51.100.71' } });
async function pose(root:Locator) {
 return root.locator('[data-position=active]').evaluate(el=>({
  href:el.querySelector('a')!.getAttribute('href'),
  cards:Array.from(el.querySelectorAll('.art-window,.art-mini,.floating-tag,.art-label'),card=>{
   const box=card.getBoundingClientRect(),style=getComputedStyle(card);
   return [box.x,box.y,box.width,box.height,style.translate,style.rotate];
  }),
  story:Array.from(el.querySelectorAll('.scene-art svg *'),part=>{
   const style=getComputedStyle(part);return [style.transform,style.opacity,style.strokeDashoffset];
  }),
 }));
}
async function clockPage(page:Page) {
 await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
 await page.clock.pauseAt(new Date('2026-01-01T00:00:01Z'));
 await page.goto('/');await page.clock.runFor(1600);
 return page.locator('[data-scenario]');
}
async function selectScene(root:Locator,index:number) {
 if(await root.locator(`[data-dot="${index}"]`).getAttribute('aria-pressed')==='true')
  await root.locator(`[data-dot="${(index+1)%6}"]`).click({force:true});
 await root.locator(`[data-dot="${index}"]`).click({force:true});
}
async function elapsed(root:Locator) {return Number(await root.getAttribute('data-camera-progress'));}
async function progressScale(root:Locator) {
 return root.locator('[data-dot][aria-pressed=true] i').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).a);
}

for (const trace of [false,true]) {
 for (let caseId=0;caseId<80;caseId++){
  test(`deadline diagnostic ${trace ? 'capture' : 'control'} ${caseId+1}`, async ({page}) => {
   if(trace) await page.addInitScript(() => {
    (window as any).__deadlineTargets = [];
    document.addEventListener('click', event => {
     const target = event.target instanceof Element ? event.target : null;
     const dot = target?.closest('[data-dot]');
     const lang = target?.closest('[data-lang]');
     const active = document.querySelector('[data-dot][aria-pressed=true]');
     const root = document.querySelector('[data-scenario]');
     (window as any).__deadlineTargets.push({
      dot: dot?.getAttribute('data-dot') ?? null,
      lang: lang?.getAttribute('data-lang') ?? null,
      tag: target?.tagName ?? null,
      active: active?.getAttribute('data-dot') ?? null,
      progress: root?.getAttribute('data-camera-progress') ?? null,
      locale: document.documentElement.lang,
      trusted: event.isTrusted,
     });
    }, true);
   });
 const root=await clockPage(page);
 const initial = trace ? await root.locator('[data-dot][aria-pressed=true]').getAttribute('data-dot') : null;
 await selectScene(root,1);await page.clock.runFor(1600);
 const before=await pose(root),start=await elapsed(root);
 const activeDot = () => root.locator('[data-dot][aria-pressed=true]').getAttribute('data-dot');
 const setup = trace ? { active: await activeDot(), start } : null;
 for(const language of ['en','zh-CN','en']) {
  await page.locator(`[data-lang=${language}]`).click({force:true});
  const afterLanguage = trace ? { progress: await elapsed(root), active: await activeDot(), language: await page.locator('html').getAttribute('lang') } : null;
  await root.locator('[data-dot="1"]').click({force:true});
  const afterDot = await elapsed(root);
  if (trace) {
   const actual = await page.evaluate(() => (window as any).__deadlineTargets.slice(-6));
   const dots = await activeDot();
   if (dots !== '1' || Math.abs(afterDot - start) >= .0005 || setup?.active !== '1') {
    console.log('COMPARE_DEADLINE_EVIDENCE '+JSON.stringify({ caseId, initial, setup, expectedLanguage: language, afterLanguage, afterDot, active: dots, actual }));
   }
  }
  expect(afterDot).toBeCloseTo(start,3);
 }
 await page.clock.runFor(1600);const after=await pose(root);
 expect(after.cards).not.toEqual(before.cards);expect(after.story).not.toEqual(before.story);
 expect(await progressScale(root)).toBeCloseTo(await elapsed(root),2);
 await page.clock.runFor(3000);
 await expect(root.locator('[data-dot="2"]')).toHaveAttribute('aria-pressed','true');

  });
 }
}
