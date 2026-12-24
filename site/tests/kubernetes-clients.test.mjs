import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/kubernetes-clients.json'),[k9s,headlamp,freelens,lens,apt]=c.products;
const en=read('site/src/i18n/kubernetes-clients-en.json');
test('kubernetes clients distinguish editions, price and operational scope',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['k9s','headlamp','freelens','lens-k8s-ide','aptakube']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert.equal(p.prices[0].price,'免费');}
 assert.equal(k9s.license,'Apache-2.0');assert.equal(k9s.features.terminal_ui.value,'yes');assert.equal(k9s.features.desktop_gui.value,'no');
 assert.equal(headlamp.latest_release,'v0.47.0');assert.equal(headlamp.features.in_cluster_web.value,'yes');assert.match(headlamp.free_tier_limits,/默认关闭/);
 assert.equal(freelens.license,'MIT');assert.match(freelens.free_tier_limits,/不是商业 Lens Personal 或 Pro/);
 assert.equal(lens.open_source,false);assert.equal(lens.github_url,null);assert.match(lens.free_tier_limits,/超过 US\$10M/);assert.match(lens.free_tier_limits,/Enterprise 独有离线许可激活/);assert.equal(lens.features.extensions.value,'paid');assert.deepEqual(lens.prices.slice(1).map(p=>[p.price,p.period]),[['300','year'],['300','year'],['600','year']]);
 assert.equal(apt.open_source,false);assert.equal(apt.github_url,null);assert.match(apt.free_tier_limits,/最多 5 节点/);assert.match(apt.free_tier_limits,/15 天/);assert.match(apt.free_tier_limits,/至少三席位|最少 3 席位/);assert.match(apt.free_tier_limits,/US\$177\/年或 US\$21\/月/);assert.deepEqual(apt.prices.slice(1).map(p=>[p.price,p.period]),[['79','year'],['59','year']]);
});
test('kubernetes client catalog and prices are bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  assert(en[p.latest_release_date_note]);assert.doesNotMatch(en[p.latest_release_date_note],/[\u4e00-\u9fff]/);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('kubernetes tools exact names search',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Kubernetes cluster clients',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
