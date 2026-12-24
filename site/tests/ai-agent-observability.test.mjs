import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/ai-agent-observability.json'),[ml,lf,ph,ol]=c.products;
const en=read('site/src/i18n/ai-agent-observability-en.json');
test('agent tracing catalog distinguishes full platforms, commercial modules and SDKs',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['mlflow','langfuse','arize-phoenix','openllmetry']);
 assert.match(c.notes,/OTLP 兼容不等于完全统一事件语义/);
 for(const p of c.products){assert.equal(p.verified_at,'2026-12-24');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=5);}
 assert.equal(ml.license,'Apache-2.0');assert.match(ml.free_tier_limits,/MLFLOW_DISABLE_TELEMETRY/);assert.equal(ml.features.otlp.value,'yes');assert.equal(ml.features.governance.value,'partial');
 assert.equal(lf.open_source,false);assert.equal(lf.source_availability,'partial');assert.match(lf.license,/MIT 核心.*EE.*商业许可/);
 assert.deepEqual(lf.prices.map(p=>[p.price,p.period]),[['免费',null],['免费',null],['29','month'],['199','month'],['2499','month'],['未知',null]]);
 assert.match(lf.free_tier_limits,/50,000 units、2 人、30 天历史查看、不需绑卡/);
 assert.match(lf.free_tier_limits,/不等于到期删除/);assert.match(lf.free_tier_limits,/EE 许可合规遥测不能关闭/);
 assert.equal(ph.open_source,false);assert.equal(ph.source_availability,'partial');assert.match(ph.free_tier_limits,/禁止向第三方提供包含实质功能的托管服务/);
 assert.equal(ph.features.governance.value,'yes');assert.match(ph.free_tier_limits,/PHOENIX_TELEMETRY_ENABLED=false/);
 assert.equal(ol.features.trace_ui.value,'no');assert.equal(ol.features.eval.value,'no');
 assert.match(ol.free_tier_limits,/https:\/\/api.traceloop.com/);assert.match(ol.free_tier_limits,/TRACELOOP_BASE_URL.*TRACELOOP_TRACE_CONTENT=false/);
});
test('agent tracing bilingual catalog retains all user-facing limitations and prices',async()=>{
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
test('search by exact names and Chinese or English agent observability category',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'AI agent observability and tracing',summary_en:en[p.summary]})));
 for(const [q,id] of [['MLflow','mlflow'],['Langfuse','langfuse'],['Arize Phoenix','arize-phoenix'],['OpenLLMetry','openllmetry']])assert.equal(searchCatalog(idx,q)[0].id,id);
 for(const q of [c.category_name_zh,'AI agent observability and tracing'])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
