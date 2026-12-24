import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/ai-api-gateways.json'),[lite,na,port]=c.products;
const en=read('site/src/i18n/ai-api-gateways-en.json');
test('gateway licenses, quotas and logs are separate from actual upstream model bills',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['litellm','new-api','portkey-gateway']);
 assert.match(c.notes,/软件免费不代表模型 Token 免费/);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=6);assert.equal(p.prices[0].price,'免费');}
 assert.equal(lite.open_source,false);assert.equal(lite.source_availability,'partial');assert.match(lite.license,/MIT 核心.*商业许可/);
 assert(lite.sources.some(x=>x.endsWith('litellm/enterprise/LICENSE.md')));
 assert.match(lite.free_tier_limits,/5 人以内 SSO 免费/);assert.match(lite.free_tier_limits,/并非绝对硬上限/);
 assert.equal(na.open_source,true);assert.match(na.license,/AGPL-3.0.*第 7 节/);assert.match(na.free_tier_limits,/不称稳定 1.0/);
 assert.match(na.free_tier_limits,/原项目可见链接/);assert.equal(na.features.response_cache.value,'unknown');
 assert.equal(port.open_source,true);assert.match(port.license,/公开 Gateway 仓库/);assert.match(port.free_tier_limits,/10,000 请求及 10,000 logs.*3 天/);
 assert.match(port.free_tier_limits,/100,000 logs.*30 天.*US\$9/);assert.match(port.free_tier_limits,/绑卡、当前基础付费价格均未确认/);
 assert.equal(port.features.response_cache.value,'partial');assert.equal(port.features.budgets.value,'partial');assert.equal(port.prices[2].price,'未知');
});
test('gateway bilingual notes and free/paid plan boundaries remain visible',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('gateway exact product names and bilingual category search',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'AI model API gateways',summary_en:en[p.summary]})));
 for(const [q,id] of [['LiteLLM','litellm'],['New API','new-api'],['Portkey Gateway','portkey-gateway']])assert.equal(searchCatalog(idx,q)[0].id,id);
 for(const q of [c.category_name_zh,'AI model API gateways'])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
