import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/mac-app-updaters.json'),en=read('site/src/i18n/mac-app-updaters-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Mac updater comparisons keep scan, installation, sharing, and retirement distinct',()=>{
 const [latest,up,upto,flood,vt,mac]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['latest-app-updater','updatest','upto-mac','floodtide','version-tracker-mac','macupdater']);
 assert.equal(latest.open_source,true);assert.equal(latest.features.app_store.value,'partial');assert.match(latest.free_tier_limits,/测试版|0.12-beta2/);
 assert.equal(up.prices[2].price,'12.99');assert.match(up.free_tier_limits,/免费用户也如此/);assert.equal(up.features.app_store.value,'partial');assert.equal(up.features.private_inventory.value,'partial');
 assert.match(upto.free_tier_limits,/取消后保留当前版本及本地功能/);assert.equal(upto.features.rollback.value,'yes');
 assert.match(flood.free_tier_limits,/默认共享/);assert.match(flood.free_tier_limits,/匿名使用统计独立且默认关闭/);assert.equal(flood.prices[2].period,'year');
 assert.match(vt.free_tier_limits,/每个使用账户独立计席/);assert.match(vt.free_tier_limits,/免费扫描，付费/);assert.equal(vt.prices.length,7);
 assert.equal(mac.maintenance_status,'停止维护');assert.match(mac.free_tier_limits,/计划保留至 2026-12-31/);assert.match(c.notes,/备份旧版本应用不等于备份应用数据/);
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(!logos[p.id]);assert(p.sources.length>=2);
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[s],'string',s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s);}
 }
});
test('group, cover and product search stay bilingual',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"mac-utilities", "mac-app-updaters", "app-store-account-tools"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-mac-app-updaters-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
