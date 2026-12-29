import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/static-code-security-scanners.json'),en=read('site/src/i18n/static-code-security-scanners-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('SAST scanners distinguish first-party scope, local and cloud, rule licensing and free eligibility',()=>{
 const [s,q,son,b,g,br]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['semgrep-ce','github-codeql','sonarqube-community-build','bandit-python','gosec','brakeman']);
 assert.match(s.license,/LGPL-2.1.*SRL 1.0/);assert.equal(s.features.crossfile.value,'no');assert.match(s.free_tier_limits,/10 仓库\/10 贡献者/);assert.match(s.free_tier_limits,/Intel Mac 无原生引擎包/);
 assert.equal(q.open_source,false);assert.match(q.free_tier_limits,/GitHub.com 托管且维护的开源代码库/);assert.match(q.free_tier_limits,/不支持 PHP\/Scala/);assert.equal(q.prices[1].price,'30');
 assert.equal(son.open_source,false);assert.match(son.license,/SSALv1/);assert.match(son.free_tier_limits,/无 PR 分析、注入漏洞检测和 Advanced SAST/);assert.equal(son.features.ci.value,'partial');
 assert.equal(b.features.multilanguage.value,'no');assert.match(b.free_tier_limits,/sarif extras/);assert.equal(g.features.multilanguage.value,'no');assert.match(g.free_tier_limits,/外部服务/);
 assert.equal(br.open_source,false);assert.match(br.free_tier_limits,/自己的软件列为非 Commercial Use/);assert.match(br.free_tier_limits,/须商业许可/);
 assert.match(c.notes,/不替代依赖漏洞扫描/);assert(en[c.notes]);
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(!logos[p.id]);assert(p.sources.length>=5);
  for(const t of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.flatMap(x=>[x.price,x.note]),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x)&&x!=='免费')){assert.equal(typeof en[t],'string',t);assert.doesNotMatch(en[t],/[\u4e00-\u9fff]/,t);}
 }
});
test('SAST category is grouped after supply chain tools and searchable bilingually',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"software-vulnerability-scanners", "static-code-security-scanners", "application-secrets-management"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-static-code-security-scanners-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
