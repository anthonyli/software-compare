import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/api-clients.json'), names=['apifox','apidog','thunder-client'];
const [fox,dog,th]=names.map(id=>c.products.find(p=>p.id===id));
const en=read('site/src/i18n/api-terminal-clients-en.json');
test('API clients distinguish regional free-tier, annual prices and offline limitations',()=>{
 for(const p of [fox,dog,th]){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=8);assert.equal(p.open_source,false);assert.equal(p.github_url,null);assert.equal(p.github_stars,null);}
 assert.equal(fox.latest_release,'2.8.54');assert.match(fox.free_tier_limits,/2.8.55-alpha.1/);
 assert.match(fox.free_tier_limits,/不限制成员、团队和项目数量/);assert.match(fox.free_tier_limits,/10,000 运行步骤、每 6 小时/);assert.match(fox.free_tier_limits,/离线空间仍处于内测/);
 assert.deepEqual(fox.prices.map(p=>[p.price,p.period]),[['免费',null],['182','year'],['234','year'],['354','year'],['未知',null]]);
 assert.match(fox.price_summary,/228、¥468、¥708/);assert.equal(fox.features.collections.value,'partial');
 assert.equal(dog.latest_release,'2.8.55');assert.match(dog.free_tier_limits,/4 人、5 个团队项目、7 天/);assert.match(dog.free_tier_limits,/10,000 次、自托管 Runner Mock 每月 100,000 次/);assert.match(dog.free_tier_limits,/14 天付费试用通常需支付信息/);
 assert.deepEqual(dog.prices.map(p=>[p.price,p.period]),[['免费',null],['108','year'],['216','year'],['324','year'],['未知',null]]);assert.match(dog.price_summary,/Enterprise 仅年付/);
 assert.deepEqual(th.prices.map(p=>[p.price,p.period]),[['免费',null],['36','year'],['84','year'],['192','year']]);
 assert.match(th.free_tier_limits,/50 次，CI\/CD 集合运行无次数限制/);assert.match(th.free_tier_limits,/Enterprise 才提供离线激活/);assert.match(th.free_tier_limits,/独立 MCP Server 开源不表示客户端开源/);
 assert.equal(th.features.cli.value,'yes');assert.equal(th.latest_release,null);
});
test('API client details are bilingual without fake free-tier or missing pricing labels',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 for(const p of [fox,dog,th]){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('new API products exact-name searches',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'API clients',summary_en:en[p.summary]})));
 for(const [q,id] of [['Apifox','apifox'],['Apidog','apidog'],['Thunder Client','thunder-client']])assert.equal(searchCatalog(idx,q)[0].id,id);
});

test('local-first API client free, annual and perpetual licenses are accurately distinguished',async()=>{
 const [b,y]=['bruno','yaak'].map(id=>c.products.find(p=>p.id===id));
 assert.equal(b.verified_at,'2026-12-24');assert.equal(y.verified_at,'2026-12-24');
 assert.deepEqual(b.prices.map(p=>[p.price,p.period]),[['免费',null],['72','year'],['132','year'],['216','year']]);
 assert.match(b.free_tier_limits,/2 个工作区、Collection Runner 不限次数、每月 5 次 OpenAPI 同步/);
 assert.match(b.free_tier_limits,/外部 Git 客户端免费提交、推送、切换分支/);
 assert.match(b.free_tier_limits,/应用内 Git provider 限 public/);
 assert.match(b.free_tier_limits,/标记为 secret 的变量从导出中排除/);
 assert.deepEqual(y.prices.map(p=>[p.price,p.period]),[['免费',null],['免费',null],['79','year'],['349','once'],['149','year']]);
 assert.match(y.free_tier_limits,/首次启动起可试用 30 天/);assert.match(y.free_tier_limits,/没有未来更新或支持/);assert.match(y.free_tier_limits,/买断则包含未来更新/);
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 for(const p of [b,y]){
  for(const s of [p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),p.features.collections.note]){
   assert.equal(cleanPublicText(s),s);assert(en[s]);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  const zh=formatPriceDisplay(p,'zh'),d=formatPriceDisplay(p,'en');
  assert.equal(zh.tableCell,p.pricing_model);assert.match(d.tableCell,/Free/);assert.equal(d.summary,en[p.price_summary]);
  for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
