import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const all=read('categories/artifact-registries.json'),c={...all,products:all.products.filter(p=>p.category_variant==='oci-registry')},[h,z,d,q]=c.products;
const en=read('site/src/i18n/artifact-registries-en.json');
test('OCI registries distinguish signature policy, scan, storage and caching boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['harbor','zot-registry','distribution-registry','project-quay']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.equal(p.license,'Apache-2.0');assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert.equal(p.prices[0].price,'免费');}
 assert.equal(h.features.signature_verification.value,'yes');assert.match(h.free_tier_limits,/缓存项目不允许直接推送镜像/);assert.match(h.free_tier_limits,/同时开启两种策略时制品需要两种签名/);
 assert.equal(z.features.signature_verification.value,'yes');assert.match(z.free_tier_limits,/Docker schema 2 需配置 http.compat/);assert.match(z.free_tier_limits,/不等于默认拒绝未签名下载/);
 assert.equal(d.features.access_control.value,'partial');assert.equal(d.features.vuln_scan.value,'no');assert.equal(d.features.signature_verification.value,'no');assert.equal(d.features.web_ui.value,'no');assert.match(d.free_tier_limits,/OCI Distribution Spec 1.0.1/);assert.match(d.free_tier_limits,/GC 应在只读或停服状态运行/);
 assert.equal(q.latest_release,'v5.0.1');assert.match(q.free_tier_limits,/v3.10.30/);assert.equal(q.features.active_mirroring.value,'partial');assert.match(q.free_tier_limits,/OCI Referrers API 制品（例如 SBOM 与 Cosign 签名）目前不会被镜像同步/);
});
test('OCI registries have bilingual display and infrastructure cost boundaries',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note).filter(Boolean)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  assert(en[p.latest_release_date_note]);assert.doesNotMatch(en[p.latest_release_date_note],/[\u4e00-\u9fff]/);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('OCI registry exact names are searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Self-hosted OCI registries',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
