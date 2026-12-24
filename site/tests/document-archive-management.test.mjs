import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/document-archive-management.json'),[p,d,m,y]=c.products;
const en=read('site/src/i18n/document-archive-management-en.json');
test('document archive tools distinguish open-source licensing, remote OCR and document permissions',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['paperless-ngx','docspell','papermerge-oss','mayan-edms']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert.equal(p.prices[0].price,'免费');}
 assert.equal(p.latest_release,'v3.6.3');assert.match(p.free_tier_limits,/远程 OCR 默认关闭/);assert.match(p.free_tier_limits,/不包含 API token/);assert.equal(p.features.document_acl.value,'yes');
 assert.equal(d.license,'AGPL-3.0');assert.equal(d.features.versioning.value,'no');assert.equal(d.features.document_acl.value,'no');assert.match(d.free_tier_limits,/没有细粒度权限管理/);
 assert.equal(m.license,'Apache-2.0');assert.equal(m.latest_release,'3.5.3');assert.match(m.free_tier_limits,/只搜索元数据而非文档全文/);assert.equal(m.features.full_text_search.value,'yes');
 assert.equal(y.license,'GPL-2.0-only');assert.equal(y.github_url,null);assert.equal(y.github_stars,null);assert.match(y.free_tier_limits,/ClamAV 扫描可按文档类型开启，默认关闭/);
});
test('document archive bilingual display and source notes',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  assert(en[p.latest_release_date_note]);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('document archive tool names are searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Document archive and OCR management',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
