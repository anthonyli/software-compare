import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/release-management-tools.json'),en=read('site/src/i18n/release-management-tools-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Release automation distinguishes review, registry, licenses and preview permissions',()=>{
 const [rp,s,ch,go,ri,gc]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['release-please','semantic-release','changesets','goreleaser','release-it','git-cliff']);
 assert.equal(rp.features.release_pr.value,'yes');assert.equal(rp.features.registry.value,'partial');assert.match(s.free_tier_limits,/仍验证 Git 推送权限/);
 assert.equal(ch.latest_release,'@changesets/cli@3.2.0');assert.match(ch.free_tier_limits,/不是默认按 Git 提交自动推导版本/);
 assert.equal(go.license,'MIT');assert.equal(go.features.monorepo.value,'paid');assert.match(go.free_tier_limits,/独立闭源程序/);assert.match(go.free_tier_limits,/最长 90 天/);
 assert.deepEqual(go.prices.filter(x=>x.period==='year').map(x=>x.price),['165','247','948','3300']);
 assert.match(ri.free_tier_limits,/不能假定无副作用/);assert.equal(gc.license,'MIT OR Apache-2.0');assert.equal(gc.features.registry.value,'no');
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(logos[p.id],undefined,p.id);assert(p.sources.length>=5);
  for(const str of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);}
 }
});
test('Distinct bilingual release tooling category and product search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"ci-cd-platforms", "release-management-tools", "github-actions-workflow-tools"/);
 assert.match(en[c.notes],/Preview does not guarantee publishing success/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-release-management-tools-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
