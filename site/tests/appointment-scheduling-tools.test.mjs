import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/appointment-scheduling-tools.json'),en=read('site/src/i18n/appointment-scheduling-tools-en.json');
const [cal,diy,ce,tc]=c.products;
test('booking links preserve license, seat, payment and agent limits',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['cal-com','cal-diy','calendly','tidycal']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.equal(cal.open_source,false);assert.equal(diy.open_source,true);assert.equal(diy.license,'MIT');assert.equal(diy.features.team_routing.value,'no');
 assert.match(cal.free_tier_limits,/2026-04-14 商业 Cal.com 转为闭源/);assert.match(diy.free_tier_limits,/早于拆分/);
 assert.match(ce.free_tier_limits,/免费\/试用 API 创建预约每用户每天 5 次/);
 assert.match(tc.free_tier_limits,/API 付费类型仅在优惠券抵至零时可预约/);assert.match(tc.free_tier_limits,/新购仅 4 成员/);
});
test('appointment category contains bilingual boundaries and office placement',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(Boolean))]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
 const config=fs.readFileSync(new URL('../../site/src/config.ts',import.meta.url),'utf8');assert.match(config,/"calendar-management-tools", "appointment-scheduling-tools"/);
});
