import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/collaborative-whiteboards.json'),[e,m,f,w,a]=c.products;
const en=read('site/src/i18n/collaborative-whiteboards-en.json');
test('whiteboards distinguish free limits, collaboration, licenses and retirement',()=>{
 assert.deepEqual(c.products.map(x=>x.id),['excalidraw','miro','figjam','microsoft-whiteboard','apple-freeform']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);}
 assert.equal(e.license,'MIT');assert.equal(e.features.mcp_access.value,'paid');assert.match(e.free_tier_limits,/1 个无限画布/);
 assert.equal(m.features.private_access.value,'paid');assert.match(m.free_tier_limits,/仅最近 3 块保持可编辑/);assert.match(m.free_tier_limits,/100 次\/日/);assert.equal(m.features.offline_edit.value,'no');
 assert.match(f.free_tier_limits,/3 个团队 FigJam 文件/);assert.match(f.free_tier_limits,/每月 20 次/);assert.match(f.free_tier_limits,/不直接导出 SVG/);
 assert.deepEqual(w.platforms,['Web','Microsoft Teams']);assert.match(w.free_tier_limits,/2026 年 10 月 16 日独立 Windows、iOS、Android 应用退役/);assert.match(w.free_tier_limits,/未明确确认个人账户后续 Web 可用范围/);
 assert.equal(a.features.ai_generate.value,'paid');assert.match(a.free_tier_limits,/非基础编辑收费/);assert.equal(a.features.editable_backup.value,'partial');
});
test('whiteboards bilingual display and published pricing',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('whiteboard exact names are searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Collaborative whiteboards',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
