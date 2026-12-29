import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/visual-agent-builders.json'),en=read('site/src/i18n/visual-agent-builders-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('visual agent builders distinguish licenses, hosted plans, governance and maintenance',()=>{
 const [d,l,f,co,r]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['dify','langflow','fastgpt','coze-studio','ragflow']);
 assert.equal(d.open_source,false);assert.equal(f.open_source,false);
 assert.match(d.license,/修改版 Apache-2.0/);assert.match(f.license,/附加商业条件/);
 assert.match(d.free_tier_limits,/200 一次性.*1,000 次累计触发不按月重置/);
 assert.match(d.price_summary,/US\$590\/年.*US\$1590\/年/);
 assert.match(l.free_tier_limits,/2026-04-09 移除 DataStax Langflow/);
 assert.match(l.free_tier_limits,/授权插件才真正执行角色策略/);assert.equal(l.features.governance.value,'partial');
 assert.match(f.free_tier_limits,/重置周期未确认.*600 组索引（不是文档数）/);
 assert.match(f.free_tier_limits,/国际云账号\/数据与中国站隔离/);
 assert.equal(co.maintenance_status,'低频维护');assert.equal(co.archived,false);
 assert.equal(co.features.mcp_client.value,'unknown');assert.equal(co.features.mcp_server.value,'unknown');
 assert.match(co.free_tier_limits,/最后推送 2026-07-29/);
 assert.match(r.free_tier_limits,/不提供 API Key/);assert.match(r.free_tier_limits,/self-host 模式共享配置的用户身份/);
 assert.match(c.notes,/Flowise 官方仓库 2026-08-13 归档/);
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(p.verified_at,'2026-12-28');assert.equal(logos[p.id],p.id==='dify'?"https://assets.dify.ai/official/resources/dify-design-kit.zip":undefined,p.id);
  assert(p.sources.length>=6);
  for(const str of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){
    assert.equal(typeof en[str],'string',str);assert.doesNotMatch(en[str],/[\u4e00-\u9fff]/,str);
  }
 }
});
test('visual agent builders category is distinct, bilingual and searchable',async()=>{
 const cfg=fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8');
 assert.match(cfg,/id: "ai"[^\n]+"visual-agent-builders"/);
 assert.match(en[c.notes],/Flowise was archived/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-visual-agent-builders-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
