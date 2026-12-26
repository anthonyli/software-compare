import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/llm-evaluation-tools.json'),en=json('site/src/i18n/llm-evaluation-tools-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('LLM eval tools separate local frameworks, optional hosted quotas, data disclosure and performance testing',()=>{
 const [p,d,r,i,e]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['promptfoo','deepeval','ragas','inspect-ai','evalscope']);
 assert.match(p.free_tier_limits,/不等于一般质量评估次数/);assert.match(p.free_tier_limits,/每进程发一次退出确认/);
 assert.equal(d.prices[0].price,'免费');assert.equal(d.prices[2].price,'200');assert.equal(d.prices[3].price,'2000');assert.match(d.free_tier_limits,/不是本地库额度/);assert.match(d.free_tier_limits,/DEEPEVAL_TELEMETRY_OPT_OUT/);
 assert.equal(r.features.deterministic.value,'yes');assert.match(r.free_tier_limits,/RAGAS_DO_NOT_TRACK=true/);
 assert.equal(i.features.rag_metrics.value,'partial');assert.match(i.free_tier_limits,/隔离环境必须显式绑定与配置/);
 assert.equal(e.features.performance_metrics.value,'yes');assert.equal(e.features.rag_metrics.value,'partial');assert.match(e.free_tier_limits,/切勿对公共生产 API 压测/);
 for(const x of cat.products){assert.equal(x.open_source,true);assert.equal(logo[x.id],undefined);assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"agent-development-frameworks", "llm-evaluation-tools", "ai-agent-observability"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-llm-evaluation-notes/);
});
