import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8')),c=read('categories/agent-development-frameworks.json'),e=read('site/src/i18n/agent-development-frameworks-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Agent frameworks distinguish persistence, cloud billing, archive status and enterprise licensing',()=>{
 const[l,k,m,a,i,s,o,g]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['langgraph','crewai','microsoft-agent-framework','ag2','llamaindex','mastra','openai-agents-sdk','microsoft-autogen']);
 assert.match(l.free_tier_limits,/不含 Agent Server/);assert.match(l.free_tier_limits,/外部副作用需幂等/);assert.equal(l.prices.find(x=>x.plan==='LangSmith Plus').price,'39');
 assert.match(k.free_tier_limits,/上限 50/);assert.match(k.free_tier_limits,/未找到快照时会回退/);
 assert.match(m.free_tier_limits,/Go 目前公开预览/);assert.equal(m.github_stars,508);
 assert.match(a.free_tier_limits,/保存原始事件/);assert.equal(a.features.durable_resume.value,'partial');
 assert.match(i.free_tier_limits,/MemoryWorkflowStore 重启丢失/);assert.match(i.free_tier_limits,/并非 Agent 执行额度/);
 assert.match(s.license,/Apache-2.0.*EE/);assert.match(s.free_tier_limits,/不得用于生产或再分发/);assert.match(s.free_tier_limits,/360 GB-hours/);
 assert.match(o.free_tier_limits,/默认 tracing 开启/);assert.match(o.free_tier_limits,/OPENAI_AGENTS_DISABLE_TRACING=1/);assert.equal(o.features.durable_resume.value,'partial');
 assert.equal(g.archived,true);assert.equal(g.maintenance_status,'已归档');assert.match(g.license,/MIT.*CC-BY-4.0/);assert.match(g.free_tier_limits,/2026-11-20 归档/);assert.match(g.free_tier_limits,/不再提供 bug 修复、安全修复、新功能或支持/);assert.match(g.free_tier_limits,/Microsoft Agent Framework/);
 for(const x of c.products){assert.equal(logos[x.id],x.id==='llamaindex'?'https://www.llamaindex.ai/assets/brand/kit/llamaindex-mark.svg':x.id==='ag2'?'https://raw.githubusercontent.com/ag2ai/brand-assets/2fffc84eb4b0b2899023f6d0872dffec6d1bda4b/logos/AG2_64x64_Black.png':undefined,x.id);assert.deepEqual(Object.keys(x.features),c.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
});
test('Agent framework category is in AI, with bilingual notes warning about AutoGen',()=>{assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"realtime-voice-agents", "agent-development-frameworks", "llm-evaluation-tools", "ai-agent-observability"/);assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/\bdata-agent-development-frameworks-notes\b/);assert.match(c.notes,/Microsoft AutoGen 已归档/);assert.match(e[c.notes],/Microsoft AutoGen is archived/)});
