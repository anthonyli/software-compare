import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/application-secrets-management.json'),[v,b,i,d]=c.products;
const en=read('site/src/i18n/application-secrets-management-en.json');
test('application secrets managers distinguish license, identity billing and entitlement',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['hashicorp-vault','openbao','infisical','doppler']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert.equal(p.prices[0].price,'免费');}
 assert.equal(v.open_source,false);assert.equal(v.license,'BUSL-1.1');assert.equal(v.features.approval.value,'paid');assert.match(v.free_tier_limits,/公布后四年转换 MPL-2.0/);assert.match(v.free_tier_limits,/内部生产使用/);
 assert.equal(b.license,'MPL-2.0');assert.equal(b.features.approval.value,'yes');assert.match(b.free_tier_limits,/从内置改为外部插件/);
 assert.equal(i.license,'MIT');assert.equal(i.open_source,true);assert.equal(i.prices[1].price,'240');assert.equal(i.prices[2].price,'480');assert.match(i.free_tier_limits,/不保留 5 个免费身份/);assert.match(i.free_tier_limits,/30 题 45 分钟考试达到 80%/);assert.match(i.free_tier_limits,/不可用于工作、客户或副业/);
 assert.equal(d.open_source,false);assert.equal(d.github_url,null);assert.equal(d.github_stars,null);assert.equal(d.prices[1].price,'8');assert.equal(d.prices[2].price,'21');assert.match(d.free_tier_limits,/离线使用是之前内容而非实时更新/);
});
test('secrets management bilingual display and price plan details',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  if(p.latest_release_date_note){assert(en[p.latest_release_date_note]);assert.doesNotMatch(en[p.latest_release_date_note],/[\u4e00-\u9fff]/);}
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('secrets management exact products and Vault short name are searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Application secrets management',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
