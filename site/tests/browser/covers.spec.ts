import {test,expect} from '@playwright/test';
test('every catalog card cover loads on desktop and mobile',async({page})=>{
 for(const width of [1280,390]){
  await page.setViewportSize({width,height:900});
  await page.goto('/');
  // Homepage role previews reuse .dir-cover but intentionally hide overflow cards on mobile.
  // Topic navigation hides non-selected cards; explicitly expand every group before checking every cover.
  for(const button of await page.locator('#categories [data-topic-link="all"]').all()) await button.click();
  const covers=page.locator('#categories .dir-cover img');
  await expect(page.locator('#categories .dir-cover img:visible')).toHaveCount(await covers.count());
  expect(await covers.count()).toBeGreaterThan(0);
  for(const img of await covers.all()){
   await img.scrollIntoViewIfNeeded();
   await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>el.complete && el.naturalWidth>0)).toBe(true);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 }
});
