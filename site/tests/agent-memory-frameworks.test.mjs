import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/agent-memory-frameworks.json'), en=read('site/src/i18n/agent-memory-frameworks-en.json');
const [mem,zep,graph,cog,letta,lang]=c.products;
test('developer agent memory category separates OSS libraries and hosted services',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['mem0','zep-cloud','graphiti','cognee','letta','langmem']);
 assert.match(c.notes,/用户范围不等于访问权限/);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-30');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key)); assert(p.sources.length>=5);}
 assert.match(mem.license,/Apache-2.0.*Platform/);assert.match(mem.free_tier_limits,/首 30 天.*BYOK|首 30 天.*自带模型 Key/);assert.match(mem.free_tier_limits,/OSS 移除内置图记忆/);
 assert.equal(mem.features.temporal_graph.value,'partial');
 assert.equal(zep.open_source,false);assert.equal(zep.github_url,undefined);assert.equal(zep.github_stars,null);assert.match(zep.free_tier_limits,/350 字节/);assert.deepEqual(zep.prices.map(p=>p.price),['免费','125','375','询价']);
 assert.equal(graph.features.managed_cloud.value,'no');assert.equal(graph.features.authorization.value,'no');
 assert.match(cog.free_tier_limits,/初始 US\$10 不等于每月免费额度/);assert.equal(cog.features.temporal_graph.value,'partial');
 assert.equal(letta.github_url,'https://github.com/letta-ai/letta-code');assert.match(letta.free_tier_limits,/Git 历史/);assert.equal(letta.features.semantic_retrieval.value,'partial');
 assert.match(lang.free_tier_limits,/InMemoryStore（内存，非持久）/);assert.equal(lang.features.authorization.value,'no');assert.equal(lang.release_source,'catalog');
});
test('agent memory bilingual source-backed boundaries and price display',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes); assert(en[c.notes]);
 for(const p of c.products){
  for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){
   assert.equal(cleanPublicText(s),s); assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
  }
  const d=formatPriceDisplay(p,'en'); assert.equal(d.summary,en[p.price_summary]); for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/);
 }
});
test('search and navigation distinguish consumer memory from developer memory',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Agent long-term memory frameworks',summary_en:en[p.summary]})));
 for(const [q,id] of [['Mem0','mem0'],['Zep Cloud','zep-cloud'],['Graphiti','graphiti'],['Cognee','cognee'],['Letta','letta'],['LangMem','langmem']])assert.equal(searchCatalog(idx,q)[0].id,id);
 for(const q of [c.category_name_zh,'Agent long-term memory frameworks'])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
 const page=fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8');
 assert.match(page,/data-agent-memory-frameworks-notes/);
 for(const path of ['vector-databases','graph-databases','agent-development-frameworks'])assert(page.includes('/c/'+path+'/'));
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"ai-agent-observability", "agent-memory-frameworks", "ai-api-gateways"/);
});
