import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../../',import.meta.url);
const c=JSON.parse(fs.readFileSync(new URL('categories/ai-memory.json',root)));
const read=id=>JSON.parse(fs.readFileSync(new URL(`site/src/i18n/${id}.json`,root)));
const en={...read('content-en'),...read('public-content-en'),...read('taosheng-license-en'),...read('ai-memory-en')};
const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
test('AI memory tools have complete sourced feature rows and translations',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['taosheng','omi','screenpipe','auday','fanear']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3);assert.equal(p.collected_at,p.id==='fanear'?'2026-12-14':'2026-11-14');}
 for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);
 const config=fs.readFileSync(new URL('site/src/config.ts',root),'utf8');assert(config.includes('"ai-memory"'));
 const labels=fs.readFileSync(new URL('site/src/i18n/labels.ts',root),'utf8');assert(labels.includes('"ai-memory": { zh: "AI 记忆助手", en: "AI memory assistants" }'));
});
test('capture privacy and current Screenpipe license are not overstated',()=>{
 const [tao,omi,screen]=c.products;
 assert.equal(screen.open_source,false);assert.equal(screen.license,'Screenpipe Commercial License');assert.match(screen.price_summary,/7 天/);assert.match(screen.free_tier_limits,/遥测默认开启/);
 assert.match(tao.free_tier_limits,/云转写\/LLM/);assert.match(tao.free_tier_limits,/不是原生 Mac/);assert.match(omi.free_tier_limits,/连接云后端/);
 for(const p of c.products)assert.equal(p.features.local_pipeline.value,'partial');
 assert.equal(tao.features.screen_history.value,'no');
 assert.match(c.notes,/不用于隐蔽监控/);
});

test('TaoSheng scopes iPhone beta, Android feature matrix and relay-based agent access',()=>{
 const p=c.products.find(({id})=>id==='taosheng');
 assert.deepEqual(p.platforms,['Android','iOS']);
 assert.match(p.summary,/主要功能为 Android 版.*iOS 26\+ 开放测试.*不完全相同/);
 assert.match(en[p.summary],/describe Android.*open beta for iOS 26\+.*does not have full feature parity/);
 assert.match(p.price_summary,/iOS 测试版许可未核实.*官方服务会员或体验点.*不额外扣点.*套餐价格未核实/);
 assert.match(en[p.price_summary],/iOS beta license is unverified.*entitlement is active.*without an extra point charge.*prices are unverified/);
 const note=p.features.agent_integration.note;
 assert.match(note,/加密后由官方中继.*最多 5 个智能体.*3 个月.*30 分钟.*原话默认不共享.*不发送原录音、声纹或问问聊天.*解密密钥.*可信智能体.*未核实 MCP/);
 assert.match(en[note],/encrypted records.*relay.*five agents.*three months.*30-minute window.*off by default.*does not send raw recordings, voiceprints or memory-chat messages.*decryption key.*trusted agent.*MCP protocol support is unverified/);
 assert.ok(p.sources.includes('https://github.com/0xCoach/TaoSheng/releases/tag/v0.9.0'));
});
