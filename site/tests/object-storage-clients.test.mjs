import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/object-storage-clients.json');
const [b,d,s]=c.products;
const en=read('site/src/i18n/object-storage-clients-en.json');
test('object storage clients are distinct from hosted capacity, and R2 support is sourced',()=>{
 assert.equal(c.category_slug,'object-storage-clients');
 assert.deepEqual(c.products.map(p=>p.id),['blob0','cyberduck','cs-browser']);
 assert.match(c.notes,/免费软件不包含存储、API 请求或出站额度/);
 for(const p of c.products){
   assert.equal(p.verified_at,'2026-12-24');
   assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));
   assert.equal(p.features.r2_profile.value,'yes');
   assert(p.sources.length>=6);
 }
 assert(b.sources.includes('https://blob0.com/pricing'));
 assert(d.sources.includes('https://docs.cyberduck.io/protocols/s3/cloudflare/'));
 assert(s.sources.includes('https://s3browser.com/s3-compatible-storage.php'));
});
test('free bucket, optional store, and personal-only commercial limits are separate',()=>{
 assert.deepEqual(b.platforms,['macOS']); assert.equal(b.open_source,false);
 assert.equal(b.latest_release,'0.3.2');assert.equal(b.latest_release_date,null);
 assert.match(b.free_tier_limits,/永久免费单连接.*而非旧的 30 天试用/);
 assert.deepEqual(b.prices.map(x=>x.price),['免费','16.90','64.50']);
 assert.equal(b.features.multi_connection.value,'paid');
 assert.equal(b.features.free_commercial.value,'unknown');
 assert.equal(d.license,'GPL-3.0');assert.deepEqual(d.platforms,['macOS','Windows']);
 assert.match(d.free_tier_limits,/macOS 11\+.*Linux 不是 Cyberduck GUI/);
 assert.equal(d.prices[1].price,'23.99');assert.equal(d.prices[2].price,'未知');
 assert.equal(d.features.free_commercial.value,'yes');
 assert.match(s.summary,/原名 S3 Browser/);assert.equal(s.latest_release,'13.7.9');
 assert.equal(s.features.multi_connection.value,'partial');
 assert.equal(s.features.free_commercial.value,'no');
 assert.match(s.free_tier_limits,/2 个 S3 兼容账号.*5 条.*需 Pro/);
 assert.deepEqual(s.prices.map(x=>x.price),['免费','49.99','27.97']);
});
test('new category and product detail copy is complete and bilingual, including free/paid rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
   for(const text of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
     assert.equal(cleanPublicText(text),text);assert(en[text],text);assert.doesNotMatch(en[text],/[\u4e00-\u9fff]/);
   }
   const d=formatPriceDisplay(p,'en');
   assert.equal(d.summary,en[p.price_summary]);
   for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
 assert.match(formatPriceDisplay(d,'en').cell,/Open.source.*store/i);
});
test('exact names, legacy S3 Browser name and both category languages are searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const index=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Object storage clients',summary_en:en[p.summary]})));
 for(const [q,id] of [['Blob0','blob0'],['Cyberduck','cyberduck'],['CS Browser','cs-browser'],['S3 Browser','cs-browser']])assert.equal(searchCatalog(index,q)[0].id,id);
 for(const q of ['对象存储客户端','object storage clients'])assert.deepEqual(searchCatalog(index,q).map(x=>x.id).sort(),['blob0','cs-browser','cyberduck']);
});
