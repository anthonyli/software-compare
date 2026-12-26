import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8')),c=read('categories/realtime-voice-agents.json'),e=read('site/src/i18n/realtime-voice-agents-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('Voice agents distinguish inference from hosting, constrained licenses, and hosted speech-native service',()=>{
 const[l,p,t,u]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['livekit-agents','pipecat','ten-framework','ultravox-realtime']);
 assert.match(l.free_tier_limits,/1,000 托管 Agent 会话分钟/);assert.match(l.free_tier_limits,/推理额度仅 US\$2.50/);assert.match(l.free_tier_limits,/不是 1,000 分钟完整语音费用/);
 assert.match(p.free_tier_limits,/未核实持续免费托管时长/);assert.match(p.free_tier_limits,/Daily 控制面/);assert.equal(p.features.echo_cancellation.value,'partial');
 assert.equal(t.open_source,false);assert.match(t.license,/LicenseRef-TEN/);assert.match(t.free_tier_limits,/不得在最终用户设备部署/);assert.match(t.free_tier_limits,/Agora 产品竞争/);
 assert.equal(u.open_source,false);assert.equal(u.github_stars,null);assert.equal(u.latest_release,null);assert.equal(u.features.self_host.value,'no');assert.match(u.free_tier_limits,/不承诺每月重置/);assert.match(u.free_tier_limits,/网页 Agent Builder 免费测试通话不是 API 免费额度/);assert.match(u.free_tier_limits,/流式文本输出/);
 for(const x of c.products){assert.equal(logos[x.id],undefined,x.id);assert.deepEqual(Object.keys(x.features),c.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
});
test('Voice agents category is in AI, with bilingual notes and no latency promises',()=>{assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"rag-document-parsers", "realtime-voice-agents", "agent-development-frameworks", "llm-evaluation-tools", "ai-agent-observability"/);assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/\bdata-realtime-voice-agents-notes\b/);assert.match(c.notes,/未独立实测/);assert.match(e[c.notes],/no independent benchmark/)});
