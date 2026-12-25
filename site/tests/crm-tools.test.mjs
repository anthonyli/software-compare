import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/crm-tools.json'),en=read('site/src/i18n/crm-tools-en.json');
const [h,z,t,e]=c.products;
test('CRM preserves seats, credits, mixed licensing, and separate MCP extension',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['hubspot-crm','zoho-crm','twenty-crm','espocrm']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.match(h.free_tier_limits,/按最高已购层级全账号每月共享，不叠加、不结转/);
 assert.match(z.free_tier_limits,/每组织滚动 24 小时 5,000 credits/);
 assert(z.prices.filter(p=>p.period).every(p=>p.currency==='SGD'));
 assert.match(t.license,/AGPL-3.0/);assert.match(t.license,/Commercial/);assert.match(t.free_tier_limits,/repo Latest 指 sdk\/v2.75.0/);assert.match(t.free_tier_limits,/1\/2\/4 credits/);
 assert.match(e.free_tier_limits,/当前仅支持 MCP 2026-07-28 版本/);assert.match(e.free_tier_limits,/6 个月 US\$270/);
});
test('CRM bilingual details and office placement',()=>{
 for(const s of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(Boolean))]){assert.equal(typeof en[s],'string',s);assert(en[s].length>0);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}
 const config=fs.readFileSync(new URL('../../site/src/config.ts',import.meta.url),'utf8');assert.match(config,/"appointment-scheduling-tools", "crm-tools"/);
});
