import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/container-management.json'),[portainer,dockge,komodo,dockhand]=c.products;
const en=read('site/src/i18n/container-management-en.json');
test('self-hosted container management distinguishes editions, licenses and deployment models',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['portainer','dockge','komodo','dockhand']);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=7);assert.equal(p.prices[0].price,'免费');}
 assert.equal(portainer.license,'Zlib');assert.match(portainer.free_tier_limits,/初始密钥有效期一年/);assert.match(portainer.free_tier_limits,/免费节点 vCPU 上限未确认/);
 assert.deepEqual(portainer.prices.slice(2,5).map(p=>[p.price,p.period]),[['155','year'],['1045','year'],['2095','year']]);
 assert.equal(portainer.features.scoped_access.value,'partial');
 assert.equal(dockge.license,'MIT');assert.equal(dockge.features.single_container.value,'no');assert.equal(dockge.features.kubernetes.value,'no');assert.match(dockge.free_tier_limits,/默认关闭 Console/);assert.match(dockge.free_tier_limits,/2025 年 3 月/);
 assert.equal(komodo.features.swarm.value,'yes');assert.equal(komodo.features.kubernetes.value,'no');assert.equal(komodo.features.scoped_access.value,'yes');assert.match(komodo.free_tier_limits,/MongoDB 4.4\+/);
 assert.equal(dockhand.open_source,false);assert.equal(dockhand.license,'BUSL-1.1');assert.match(dockhand.free_tier_limits,/非 OSI 开源/);assert.match(dockhand.free_tier_limits,/无员工共同使用且自行运营基础设施的个人经营者/);assert.match(dockhand.free_tier_limits,/四年后转 Apache-2.0/);assert.match(dockhand.free_tier_limits,/其他企业生产使用需付费/);assert.match(dockhand.free_tier_limits,/按运行 Dockhand 的主机而非被管理环境/);assert.equal(dockhand.features.scoped_access.value,'paid');assert.deepEqual(dockhand.prices.slice(1).map(p=>[p.price,p.period]),[['499','year'],['1499','year']]);
});
test('server container management content and pricing are bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
  assert(en[p.latest_release_date_note]);assert.doesNotMatch(en[p.latest_release_date_note],/[\u4e00-\u9fff]/);
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('container management tools exact search names',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Self-hosted container and Compose management',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
