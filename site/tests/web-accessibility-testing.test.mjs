import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/web-accessibility-testing.json'),en=read('site/src/i18n/web-accessibility-testing-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Web accessibility tools separate automation, manual checks and hosted scanning',()=>{
 const [axe,pa,ms,lh,ib,w]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['axe-core','pa11y','accessibility-insights-web','google-lighthouse','ibm-equal-access','wave-webaim']);
 assert.match(axe.free_tier_limits,/incomplete/);assert.match(pa.free_tier_limits,/22\.13\.0/);assert.match(ms.free_tier_limits,/24 项 WCAG 2\.2 AA/);
 assert.match(lh.free_tier_limits,/100 分不是认证/);assert.match(ib.free_tier_limits,/不能假定离线/);
 assert.equal(w.open_source,false);assert.equal(w.github_stars,null);assert.match(w.free_tier_limits,/周期性补充/);assert.equal(w.prices.find(x=>x.plan==='Standalone Basic').price,'4000');
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(logos[p.id],undefined,p.id);assert(p.sources.length>=5);
  for(const str of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);}
 }
});
test('Distinct bilingual accessibility category and product search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"web-e2e-testing", "web-accessibility-testing"/);
 assert.match(en[c.notes],/perfect score does not establish WCAG conformance/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-web-accessibility-testing-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
