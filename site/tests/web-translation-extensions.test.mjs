import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/web-translation-extensions.json'),en=read('site/src/i18n/web-translation-extensions-en.json');
const [t,i,r,k,d,w]=c.products;
test('translation comparison separates browser products, free caps and source/license scope',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['trancy','immersive-translate','read-frog','kiss-translator','deepl-browser-extension','twp']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4);}
 assert.equal(t.prices[1].price,'未知');assert.match(t.free_tier_limits,/价格页面显示 0 占位/);assert.match(t.free_tier_limits,/50 页\/月/);
 assert.equal(i.open_source,false);assert.match(i.free_tier_limits,/仅发布和反馈/);assert.deepEqual(i.prices.slice(1).map(x=>[x.price,x.period]),[['83.92','year'],['167.92','year']]);assert.match(i.free_tier_limits,/合理使用/);
 assert.equal(r.license,'GPL-3.0');assert.match(r.free_tier_limits,/120,000 tokens/);assert.match(r.free_tier_limits,/免费一份/);assert.match(r.features.glossary.note,/所选 LLM 生效/);assert.match(r.features.glossary.note,/Google Drive 同步/);
 assert.equal(k.pricing_model,'完全免费');assert.match(k.free_tier_limits,/Lite 去掉端侧运行时/);assert.match(k.free_tier_limits,/不还原 PDF 排版/);
 assert.deepEqual(d.prices.slice(1).map(x=>x.price),['89.88','299.88','599.88']);assert.match(d.free_tier_limits,/300,000 字符\/月/);assert.equal(d.features.local.value,'no');
 assert.equal(w.license,'MPL-2.0');assert.equal(w.features.local.value,'no');assert.equal(w.features.pdf.value,'unknown');
 const desktop=read('categories/quick-translation-ocr.json').products;assert(desktop.some(p=>p.id==='deepl-desktop'));
});
test('translation public bilingual notes and annual price display',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);}
});
test('translation search and related categories',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Bilingual web translation & language-learning extensions',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-web-translation-extensions-notes/);for(const path of ['quick-translation-ocr','browsers','local-tts-engines'])assert(page.includes('/c/'+path+'/'));
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"form-builders", "web-translation-extensions"/);
});
