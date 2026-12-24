import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/documentation-site-generators.json'),[d,v,s,m,z]=c.products;
const en=read('site/src/i18n/documentation-site-generators-en.json');
test('docs generators distinguish stable versions, local search, maintenance and compatibility',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['docusaurus','vitepress','starlight','mkdocs-material','zensical']);
 for(const p of c.products){assert.equal(p.license,'MIT');assert.equal(p.pricing_model,'完全免费');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);}
 assert.equal(d.features.doc_versions.value,'yes');assert.equal(d.features.local_search.value,'partial');
 assert.equal(v.latest_release,'v1.6.4');assert.equal(v.release_source,'catalog');assert.match(v.free_tier_limits,/2.0.0-alpha.21 属 next/);assert.equal(v.features.offline_bundle.value,'unknown');
 assert.equal(s.features.doc_versions.value,'partial');assert.match(s.free_tier_limits,/Pagefind/);
 assert.match(m.free_tier_limits,/2027-05-05/);assert.equal(m.maintenance_status,'维护中');assert.equal(m.features.offline_bundle.value,'yes');
 assert.equal(z.features.plugin_api.value,'partial');assert.match(z.free_tier_limits,/静默忽略/);assert.match(z.free_tier_limits,/官方 mike fork/);
});
test('docs generators bilingual notes and prices remain public',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s]);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
 assert(en[p.latest_release_date_note]);const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('docs generators are discoverable by exact name',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Developer documentation site generators',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
