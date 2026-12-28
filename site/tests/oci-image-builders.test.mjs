import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/oci-image-builders.json'),en=read('site/src/i18n/oci-image-builders-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('OCI builders distinguish daemon and security boundaries, version and image cost',()=>{
 const [bk,ba,j,ko,pack,ap,k]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['buildkit','buildah','jib','ko-build','buildpacks-pack','apko','kaniko-osscontainertools']);
 assert.equal(bk.features.daemonless.value,'partial');assert.match(bk.free_tier_limits,/Windows 容器支持仍属实验性/);
 assert.equal(ba.github_url,'https://github.com/podman-container-tools/buildah');assert.deepEqual(ba.platforms,['Linux']);
 assert.equal(j.features.dockerfile.value,'no');assert.match(j.free_tier_limits,/CLI v0.14.0，版本独立/);
 assert.equal(j.latest_release,'v3.5.6-gradle');assert.match(j.features.daemonless.note,/Docker 本地输出例外/);
 assert.match(ko.free_tier_limits,/默认 CGO_ENABLED=0/);assert.equal(ko.features.sbom.value,'yes');
 assert.equal(pack.features.daemonless.value,'no');assert.equal(pack.features.multi_platform.value,'partial');
 assert.match(ap.free_tier_limits,/语言依赖信息依包内嵌 SBOM/);assert.equal(ap.features.dockerfile.value,'no');
 assert.equal(k.github_url,'https://github.com/osscontainertools/kaniko');assert.equal(k.features.secret_mount.value,'partial');
 assert.match(k.features.secret_mount.note,/其他 RUN 可能读取/);assert.match(k.free_tier_limits,/遥测默认关闭/);
 assert.match(c.notes,/Google 原 Kaniko 仓库 2025-06-03 已归档/);
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(p.open_source,true);assert.equal(p.license,'Apache-2.0');
  assert.equal(p.archived,false);assert.equal(logos[p.id],undefined,p.id);
  assert(p.sources.length>=5);
  for(const str of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){
   assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);
  }
 }
});
test('OCI image builders are a searchable distinct bilingual category',async()=>{
 const cfg=fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8');
 assert.match(cfg,/"kubernetes-gitops", "oci-image-builders", "oci-container-registries"/);
 assert.match(en[c.notes],/original Google Kaniko repository was archived/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-oci-image-builders-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
