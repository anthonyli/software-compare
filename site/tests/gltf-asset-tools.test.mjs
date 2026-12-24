import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/gltf-asset-tools.json'),[gt,gp,pi,va]=c.products;
const en=read('site/src/i18n/gltf-asset-tools-en.json');
test('glTF resources separate compression, conversion, and specification validation',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['gltf-transform','gltfpack','gltf-pipeline','gltf-validator']);
 assert.match(c.notes,/规范校验通过也不代表所有引擎视觉一致/);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=5);assert.equal(p.open_source,true);assert.equal(p.prices[0].price,'免费');}
 assert.equal(gt.latest_release,'4.5.1');assert.match(gt.latest_release_date_note,/npm/);assert.match(gt.free_tier_limits,/Node.js 20\+.*KTX-Software 4.4.0\+/);
 assert.equal(gt.features.draco.value,'yes');assert.equal(gt.features.meshopt.value,'yes');assert.equal(gt.features.validate.value,'yes');
 assert.equal(gp.features.draco.value,'no');assert.equal(gp.features.texture.value,'partial');assert.match(gp.free_tier_limits,/未知扩展节点会被丢弃/);assert.match(gp.free_tier_limits,/-kn\/-km\/-ke/);
 assert.equal(pi.license,'Apache-2.0');assert.equal(pi.features.draco.value,'yes');assert.equal(pi.features.meshopt.value,'no');assert.match(pi.free_tier_limits,/resourceDirectory.*绝对路径可能被允许/);
 assert.equal(va.latest_release,'2.0.0-dev.3.10');assert.match(va.latest_release_date_note,/预发布/);assert.equal(va.features.validate.value,'partial');assert.equal(va.features.draco.value,'no');assert.match(va.free_tier_limits,/无服务端处理.*非零退出码/);
});
test('glTF asset tools retain bilingual notes, plans, and safety boundaries',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('glTF tools exact product names and bilingual category search',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'glTF/GLB asset optimization and validation',summary_en:en[p.summary]})));
 for(const [q,id] of [['glTF Transform','gltf-transform'],['gltfpack','gltfpack'],['glTF Pipeline','gltf-pipeline'],['Khronos glTF Validator','gltf-validator']])assert.equal(searchCatalog(idx,q)[0].id,id);
 for(const q of [c.category_name_zh,'glTF/GLB asset optimization and validation'])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
