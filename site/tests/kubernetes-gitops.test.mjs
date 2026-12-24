import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/kubernetes-gitops.json'),[a,fleetFlux,fleet,k]=c.products;
const en=read('site/src/i18n/kubernetes-gitops-en.json');
test('Kubernetes GitOps separates rendering, reconciliation, approvals and rollout',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['argo-cd','flux-cd','rancher-fleet','kluctl']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=8);assert.equal(p.prices[0].price,'免费');assert.equal(p.license,'Apache-2.0');assert.equal(p.open_source,true);}
 assert.equal(a.latest_release,'v3.6.7');assert.equal(a.features.helm_lifecycle.value,'partial');assert.match(a.free_tier_limits,/Helm 只负责模板渲染/);assert.match(a.free_tier_limits,/启用自动同步的应用不可直接 rollback/);assert.match(a.free_tier_limits,/均为额外组件/);
 assert.equal(fleetFlux.latest_release,'v2.10.2');assert.equal(fleetFlux.features.helm_lifecycle.value,'yes');assert.equal(fleetFlux.features.web_ui.value,'no');assert.match(fleetFlux.free_tier_limits,/镜像反射\/自动化两个控制器默认不安装/);assert.match(fleetFlux.free_tier_limits,/Flux 核心没有自己的 Web UI/);
 assert.equal(fleet.latest_release,'v0.17.1');assert.equal(fleet.features.oci_sources.value,'partial');assert.match(fleet.free_tier_limits,/默认轮询为 0 即关闭/);assert.match(fleet.free_tier_limits,/不能把两种用途当成任意 OCI manifest 源/);assert.match(fleet.free_tier_limits,/漂移纠正需启用 correctDrift/);assert.equal(fleet.features.web_ui.value,'partial');
 assert.equal(k.latest_release,'v2.28.2');assert.equal(k.features.oci_sources.value,'yes');assert.match(k.free_tier_limits,/经 kluctl oci push 上传的 OCI 项目制品/);assert.match(k.free_tier_limits,/只在结果变化时部署，并检测漂移/);assert.match(k.free_tier_limits,/设置 deployInterval 才会周期性重新部署未变化的目标/);assert.match(k.free_tier_limits,/手动批准当前渲染对象的哈希/);assert.equal(k.features.image_automation.value,'unknown');
});
test('GitOps bilingual catalog text and price display retain feature boundaries',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  assert(en[p.latest_release_date_note]);assert.doesNotMatch(en[p.latest_release_date_note],/[\u4e00-\u9fff]/);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);
 }
});
test('GitOps exact product names search',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Kubernetes GitOps delivery',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
