import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const slug='sbom-tools',c=read('categories/'+slug+'.json'),en=read('site/src/i18n/'+slug+'-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('SBOM distinguishes generation, document validation and portfolio tracking, with privacy limits',()=>{
 const [s,g,m,d,p,t]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['syft-sbom','cdxgen-sbom','microsoft-sbom-tool','cyclonedx-cli','spdx-tools-python','dependency-track']);
 assert.equal(s.features.convert.value,'partial');assert.match(s.free_tier_limits,/信息损失/);
 assert.match(g.free_tier_limits,/项目自身构建代码/);assert.match(g.free_tier_limits,/默认 CycloneDX 1.7/);
 assert.match(m.free_tier_limits,/ClearlyDefined API/);assert.match(m.free_tier_limits,/redact 仅支持 SPDX 2.2/);
 assert.equal(d.features.project.value,'partial');assert.match(d.free_tier_limits,/1.0 到 1.7/);
 assert.match(p.free_tier_limits,/只支持写而不支持读取 3.0/);assert.equal(p.features.image.value,'no');
 assert.equal(t.features.portfolio.value,'yes');assert.equal(t.features.project.value,'no');assert.match(t.free_tier_limits,/内部镜像数据源/);
 assert.equal(logos[s.id],'https://anchore.com/wp-content/uploads/2021/11/image-112.png');
 assert(fs.existsSync(new URL('../public/licenses/product-logos/syft-sbom.txt',import.meta.url)));
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.open_source);assert(p.sources.length>=4);
  if(p.id!==s.id)assert(!logos[p.id]);
  for(const v of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[v],'string',v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/,v);}
 }
});
test('SBOM is grouped after developer security tools and searchable bilingually',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"developer-secret-scanners", "sbom-tools", "diagrams-as-code"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-sbom-tools-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]]) assert.deepEqual(searchCatalog(idx,q).map(x=>x.id).sort(),c.products.map(x=>x.id).sort());
});
