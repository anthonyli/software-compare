import {test,expect} from '@playwright/test';
const entries=[['browsers','firefox',192],['ebook-readers','calibre',96],['ebook-readers','foliate',96],['disk-space-analyzers','qdirstat',96],['csv-table-tools','visidata',96],['nearby-file-transfer','warpinator',96],['local-music-players','strawberry-music-player',96],['local-music-players','audacious',96],['game-level-editors','tiled-map-editor',96],['personal-budget-tools','gnucash',96],['time-tracking-tools','activitywatch',96],['desktop-gis','qgis',96]] as const;
for(const [category,id,natural] of entries)test('verified local icon renders in both layouts and product detail: '+id,async({page})=>{
 await page.route('**/api/votes?*',r=>r.fulfill({json:{votes:[]}}));
 for(const [width,scope] of [[1280,'#matrix'],[390,'#card-list']] as const){
  await page.setViewportSize({width,height:900});await page.goto('/c/'+category+'/');const badge=page.locator(scope+' [data-product-id="'+id+'"] [data-product-logo="verified"]');await badge.scrollIntoViewIfNeeded();await expect(badge).toBeVisible();const img=badge.locator('img');await expect(img).toHaveAttribute('src','/product-logos/'+id+'.webp');await expect.poll(()=>img.evaluate((node:HTMLImageElement)=>node.naturalWidth)).toBe(natural);await expect(badge).toHaveAttribute('aria-hidden','true');
  if(id==='firefox'){
   const result=await img.evaluate((node:HTMLImageElement)=>{const c=document.createElement('canvas');c.width=node.naturalWidth;c.height=node.naturalHeight;const ctx=c.getContext('2d')!;ctx.drawImage(node,0,0);const data=ctx.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=0,b=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(data[(y*c.width+x)*4+3]){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1)}const ir=node.getBoundingClientRect(),pr=node.parentElement!.getBoundingClientRect(),s=ir.height/c.height;return {height:(b-t)*s,width:(r-l)*s,clear:Math.min(ir.left-pr.left-1+l*s,ir.top-pr.top-1+t*s,pr.right-ir.right-1+(c.width-r)*s,pr.bottom-ir.bottom-1+(c.height-b)*s)};});
   // CSS fractional dimensions may round by 1/64 px; allow that numerical precision only.
   expect(result.height).toBeGreaterThanOrEqual(20-0.02);expect(result.clear+0.02).toBeGreaterThanOrEqual(result.width/4);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto('/p/'+category+'/'+id+'/');const img=page.locator('.detail-hero [data-product-logo="verified"] img');await expect(img).toBeVisible();await expect.poll(()=>img.evaluate((node:HTMLImageElement)=>node.naturalWidth)).toBe(natural);
});
test('central terms visibly identifies Firefox trademark and links GPL source and license',async({page})=>{
 await page.goto('/terms/');await page.locator('[data-lang="en"]').click();await expect(page.locator('#icon-licenses .t-en:visible').filter({hasText:'The Firefox logo is a trademark of Mozilla.org'})).toBeVisible();
 for(const href of ['/licenses/product-logos/calibre-preferred-source.svg.txt','/licenses/product-logos/calibre-GPL.txt','/licenses/product-logos/foliate-source.svg.txt','/licenses/product-logos/qdirstat-GPL.txt','/licenses/product-logos/visidata-source.png'])await expect(page.locator('#icon-licenses a[href="'+href+'"]').first()).toBeVisible();
});
