import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/ai-api-gateways.json'),[lite,na,port,bifrost,agent,cf]=c.products;
const en=read('site/src/i18n/ai-api-gateways-en.json');
test('gateway licenses, quotas and logs are separate from actual upstream model bills',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['litellm','new-api','portkey-gateway','bifrost-gateway','agent-router','cloudflare-ai-gateway']);
 assert.match(c.notes,/软件免费不代表模型 Token 免费/);
 for(const p of c.products){assert.equal(p.verified_at,['litellm','new-api','portkey-gateway'].includes(p.id)?'2026-12-24':'2026-12-28');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=6);assert.equal(p.prices[0].price,'免费');}
 assert.equal(lite.open_source,false);assert.equal(lite.source_availability,'partial');assert.match(lite.license,/MIT 核心.*商业许可/);
 assert(lite.sources.some(x=>x.endsWith('litellm/enterprise/LICENSE.md')));
 assert.match(lite.free_tier_limits,/5 人以内 SSO 免费/);assert.match(lite.free_tier_limits,/并非绝对硬上限/);
 assert.equal(na.open_source,true);assert.match(na.license,/AGPL-3.0.*第 7 节/);assert.match(na.free_tier_limits,/不称稳定 1.0/);
 assert.match(na.free_tier_limits,/原项目可见链接/);assert.equal(na.features.response_cache.value,'unknown');
 assert.equal(port.open_source,true);assert.match(port.license,/公开 Gateway 仓库/);assert.match(port.free_tier_limits,/10,000 请求及 10,000 logs.*3 天/);
 assert.match(port.free_tier_limits,/100,000 logs.*30 天.*US\$9/);assert.match(port.free_tier_limits,/绑卡、当前基础付费价格均未确认/);
 assert.equal(port.features.response_cache.value,'partial');assert.equal(port.features.budgets.value,'partial');assert.equal(port.prices[2].price,'未知');
 assert.equal(bifrost.latest_release,'transports/v2.9.2');assert.match(bifrost.free_tier_limits,/企业组件.*不将其当成公开核心/);
 assert.match(bifrost.free_tier_limits,/仅共享 PostgreSQL 不支持多个 OSS 节点/);assert.match(bifrost.features.response_cache.note,/嵌入调用可能收费/);
 assert.equal(agent.features.virtual_keys.value,'partial');assert.equal(agent.features.response_cache.value,'partial');assert.match(agent.free_tier_limits,/与普通 Envoy Gateway 重复/);
 assert.equal(cf.open_source,false);assert.equal(cf.features.self_host.value,'no');assert.equal(cf.github_url,undefined);
 assert.match(cf.free_tier_limits,/0.5 GB\/天、保留 7 天/);assert.match(cf.free_tier_limits,/Legacy Logs 免费账户合计 100,000 条/);assert.match(cf.free_tier_limits,/5% 费用/);
 assert.match(cf.free_tier_limits,/BYOK 不适用该限额/);assert.match(cf.free_tier_limits,/缓存关闭/);assert.match(cf.free_tier_limits,/x402 支付的请求即使关闭日志采集仍记录元数据与账单明细.*不保存请求与响应正文/);assert.match(cf.free_tier_limits,/Logpush 导出规则独立/);assert.match(en[cf.free_tier_limits],/retain metadata and billing details when log collection is disabled/);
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
 for(const [q,id] of [['LiteLLM','litellm'],['New API','new-api'],['Portkey Gateway','portkey-gateway'],['Bifrost','bifrost-gateway'],['Agent Router','agent-router'],['Cloudflare AI Gateway','cloudflare-ai-gateway']])assert.equal(searchCatalog(idx,q)[0].id,id);
 for(const q of [c.category_name_zh,'AI model API gateways'])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
