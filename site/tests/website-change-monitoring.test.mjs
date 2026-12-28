import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/website-change-monitoring.json'),en=read('site/src/i18n/website-change-monitoring-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Web change monitoring separates page counts, checks, local monitoring and cloud privacy',()=>{
 const [cd,d,v,u,w]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['changedetection-io','distill-web-monitor','visualping','urlwatch','website-watcher']);
 assert.match(cd.free_tier_limits,/而非每月 5,000 次检查/);assert.equal(cd.features.self_host.value,'yes');
 assert.match(d.free_tier_limits,/随机设备 ID/);assert.match(d.free_tier_limits,/10 秒/);assert.equal(d.features.self_host.value,'no');
 assert.match(v.free_tier_limits,/达到检查额度后暂停/);assert.match(v.free_tier_limits,/API\/MCP 使用同一额度/);assert.equal(v.prices[1].price,'120');
 assert.equal(u.latest_release,null);assert.equal(u.license,'BSD-3-Clause');assert.match(u.free_tier_limits,/非发行发布时间/);
 assert.match(w.free_tier_limits,/Free 官网明确可个人及商用/);assert.match(w.free_tier_limits,/Personal 仅非商用/);assert.equal(w.prices[2].price,'299');
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(logos[p.id],undefined,p.id);assert(p.sources.length>=5);
  for(const str of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);}
 }
});
test('Distinct bilingual content monitoring category and product search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"uptime-monitoring", "website-change-monitoring", "log-management"/);
 assert.match(en[c.notes],/Page count differs from monthly checks/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-website-change-monitoring-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
