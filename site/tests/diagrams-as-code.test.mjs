import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/diagrams-as-code.json'),[m,d,p,g]=c.products;
const en=read('site/src/i18n/diagrams-as-code-en.json');
test('diagram-as-code tools distinguish versions, licenses and output boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['mermaid','d2-diagram','plantuml','graphviz']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert.equal(p.prices[0].price,'免费');}
 assert.equal(m.latest_release,'mermaid@13.0.0');assert.match(m.free_tier_limits,/当前 npm latest 12.2.0 依赖 Mermaid \^12.2.0/);assert.equal(m.features.raster_pdf.value,'partial');
 assert.equal(d.license,'MPL-2.0');assert.match(d.free_tier_limits,/TALA 布局已开源并内置/);assert.match(d.free_tier_limits,/原生 PNG 无外置无头浏览器/);
 assert.equal(p.license,'GPL-3.0');assert.match(p.free_tier_limits,/不是同一个完整 JAR 自动适用任选许可证/);assert.equal(p.features.terminal_text.value,'partial');
 assert.equal(g.license,'EPL-2.0');assert.equal(g.github_url,null);assert.equal(g.github_stars,null);assert.equal(g.latest_release,'16.1.3');assert.equal(g.features.uml_sequence.value,'partial');
});
test('diagram-as-code bilingual display and licenses',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  assert(en[p.latest_release_date_note]);assert.doesNotMatch(en[p.latest_release_date_note],/[\u4e00-\u9fff]/);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('diagram-as-code exact names are searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Diagrams as code',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
