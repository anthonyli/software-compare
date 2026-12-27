import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/calendar-management-tools.json'),en=read('site/src/i18n/calendar-management-tools-en.json');
const [g,a,f,m]=c.products;
test('calendar management preserves booking, data and MCP limits',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['google-calendar','apple-calendar','fantastical','morgen']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4)}
 assert.match(g.free_tier_limits,/每项目每产品每天 5000 请求/);assert.match(g.free_tier_limits,/2027-04-01 起 Scaled MCP/);
 assert.match(a.free_tier_limits,/iCloud Calendar 也无端到端加密/);assert.equal(a.pricing_model,'完全免费');
 assert.match(f.free_tier_limits,/日历镜像范围 2 周（Premium 6 个月）/);assert.match(f.free_tier_limits,/Android 手机、平板、折叠屏宣布 2027 规划/);
 assert.match(f.free_tier_limits,/固定回溯过去 2 周/);assert.match(f.free_tier_limits,/关闭规则不删除既有副本/);assert(f.sources.includes('https://flexibits.com/support/kb/219'));
 assert.match(m.free_tier_limits,/Calendar Propagation 则向其他日历写入忙碌副本/);assert.match(m.free_tier_limits,/停用后是否删除既有副本未核实/);
 assert.match(m.free_tier_limits,/外部 Todoist\/Notion 等任务仅只读/);assert.match(m.free_tier_limits,/不能给此类事件加入访客/);
});
test('calendar category has bilingual notes and office placement',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
 const config=fs.readFileSync(new URL('../../site/src/config.ts',import.meta.url),'utf8');assert.match(config,/"time-tracking-tools", "task-management-tools", "self-hosted-project-management", "cloud-team-project-management", "calendar-management-tools"/);
});
