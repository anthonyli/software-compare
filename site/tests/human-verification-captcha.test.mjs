import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/human-verification-captcha.json'),en=read('site/src/i18n/human-verification-captcha-en.json');
const [cf,g,h,f,a,t,b]=c.products;
test('human verification distinguishes permanent production allowances from testing, geographic plans and open-source scope',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['cloudflare-turnstile','google-recaptcha','hcaptcha','friendly-captcha','altcha','tencent-cloud-captcha','alibaba-cloud-captcha']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.match(cf.free_tier_limits,/20 个组件/);assert.match(cf.free_tier_limits,/10 个主机名/);assert.equal(cf.features.mainland.value,'paid');assert.equal(cf.features.mobile_sdk.value,'no');
 assert.match(g.free_tier_limits,/每自然月每组织共 10,000/);assert.match(g.free_tier_limits,/429/);assert.equal(g.prices[1].price,'8');assert.equal(g.features.mainland.value,'unknown');
 assert.equal(h.prices[1].price,'1188');assert.equal(h.prices[1].period,'year');assert.match(h.free_tier_limits,/合计/);
 assert.equal(f.features.free_production.value,'partial');assert.match(f.free_tier_limits,/非商业/);assert.match(f.free_tier_limits,/两周/);
 assert.equal(a.license,'MIT');assert.equal(a.open_source,true);assert.equal(a.features.self_host.value,'yes');assert.match(a.free_tier_limits,/独立|单独商业许可/);assert.equal(a.features.mobile_sdk.value,'partial');assert.equal(a.latest_release_date,'2026-12-24 07:26');
 assert.equal(t.features.free_production.value,'partial');assert.match(t.free_tier_limits,/仅测试用/);assert.match(t.free_tier_limits,/限时/);assert.equal(t.prices[1].price,'300');
 assert.equal(b.features.free_production.value,'no');assert.match(b.free_tier_limits,/不是免费验证/);assert.match(b.free_tier_limits,/2,000\/60,000\/5,000,000/);assert.equal(b.features.mobile_sdk.value,'no');
});
test('human verification bilingual notes and price rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)].filter(Boolean)){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('verification tools are searchable by exact names and belong to security topics',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Human verification & CAPTCHA',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 const nav=read('site/src/category-navigation.json');assert(nav.find(g=>g.id==='network').sections.find(s=>s.id==='security').slugs.includes(c.category_slug));
});
