import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const slug='mobile-app-demo-recording', c=read('categories/'+slug+'.json'), en=read('site/src/i18n/'+slug+'-en.json'), logos=read('site/src/lib/product-logo-sources.json');
test('mobile app demo recording distinguishes live capture from imported content, license and export limits',()=>{
 const [f,b,d,r,i]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['frameos-demo','bezel-phone-mirror','device-demo','rotato','imazing']);
 assert.match(f.price_summary,/无免费试用/);assert.equal(f.prices[0].price,'29');assert.match(f.free_tier_limits,/Mac App Store 版不含 Apple 无线录制/);assert.match(f.free_tier_limits,/最多 3 天/);
 assert.deepEqual(b.prices.slice(1,4).map(p=>p.price),['9','29','99']);assert.match(b.free_tier_limits,/使用统计/);assert.equal(b.features.wireless.value,'partial');
 assert.match(d.free_tier_limits,/试用 7 天无需账号/);assert.equal(d.features.alpha.value,'yes');assert.equal(d.prices[1].price,'未知');
 assert.deepEqual(r.prices.slice(1).map(p=>p.price),['79','89','199']);assert.match(r.free_tier_limits,/导入 Android 画面不等于真机 Android 捕获/);assert.equal(r.features.android.value,'unknown');
 assert.match(i.free_tier_limits,/录屏功能仅 macOS/);assert.match(i.free_tier_limits,/额度未在官方试用表中列明/);assert.equal(i.features.wireless.value,'no');assert.equal(i.features.frame.value,'no');
 assert.match(c.notes,/不绕过系统授权/);assert.equal(logos[f.id],'https://www.tryframeos.com/press-kit/frameos-app-icon-512.png');assert.equal(logos[b.id],'https://impresskit.net/media/press-kit-icons/icon_512x5122x_nKjEJaG.png');
 for(const p of [d,r,i])assert(!logos[p.id]);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=4);for(const v of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>x&&/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[v],'string',v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/,v);}}
});
test('mobile app demo recording is near mobile mirroring and searchable in both languages',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"mobile-screen-mirroring", "database-modeling-tools", "mobile-app-demo-recording"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-mobile-app-demo-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
