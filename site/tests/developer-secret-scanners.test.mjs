import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const slug='developer-secret-scanners',c=read('categories/'+slug+'.json'),en=read('site/src/i18n/'+slug+'-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('secret leak prevention distinguishes first-party scope, local engines, hosted scanning, and licensing',()=>{
 const [g,t,d,gg,h]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['gitleaks','trufflehog','yelp-detect-secrets','gitguardian-ggshield','github-secret-protection']);
 assert.match(g.free_tier_limits,/组织仓库需免费许可证/);assert.equal(g.features.local.value,'yes');
 assert.match(t.free_tier_limits,/默认凭据有效性验证可能联系提供商/);assert.equal(t.features.local.value,'partial');
 assert.equal(d.features.history.value,'no');assert.equal(d.features.review.value,'yes');assert.match(d.free_tier_limits,/2024 年 5 月/);
 assert.equal(gg.features.local.value,'no');assert.match(gg.free_tier_limits,/API 10,000 次\/月/);assert.match(gg.free_tier_limits,/扫描内容会发往 GitGuardian/);
 assert.equal(h.open_source,false);assert.equal(h.prices[1].price,'19');assert.match(h.free_tier_limits,/近 90 天推送提交/);
 assert.match(c.notes,/自有或获授权代码/);assert(en[c.notes]);
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(!logos[p.id]);assert(p.sources.length>=5);
  for(const v of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.flatMap(x=>[x.note]),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[v],'string',v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/,v);}
 }
});
test('secret leak prevention is grouped and searchable bilingually',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"static-code-security-scanners", "application-secrets-management", "developer-secret-scanners"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-developer-secret-scanners-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
