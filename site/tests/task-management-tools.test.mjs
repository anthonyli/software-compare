import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/task-management-tools.json'),en=read('site/src/i18n/task-management-tools-en.json');
const [a,b,d,v]=c.products;
test('task management distinguishes plans and MCP authorization',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['todoist','ticktick','things-3','vikunja']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4)}
 assert.match(a.free_tier_limits,/每月共享 10 次会话/);assert.match(a.free_tier_limits,/OAuth 只读或读写/);
 assert.equal(b.prices.at(-1).currency,'CNY');assert.match(b.free_tier_limits,/未核实 MCP 免费权益/);
 assert.match(d.free_tier_limits,/云 MCP 为写入用途/);assert.equal(d.features.collaboration.value,'no');
 assert.match(v.free_tier_limits,/私测尚未开始计费/);assert.match(v.free_tier_limits,/iPhone\/iPad 开发中/);assert.equal(v.prices[1].currency,'EUR');
});
test('task category has bilingual notes and office placement',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
 const config=fs.readFileSync(new URL('../../site/src/config.ts',import.meta.url),'utf8');assert.match(config,/"note-taking", "time-tracking-tools", "task-management-tools"/);
});
