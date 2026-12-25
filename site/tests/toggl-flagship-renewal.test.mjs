import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
test('Toggl current flagship, Track migration and future renewal are explicitly distinct',()=>{
 const c=read('categories/time-tracking-tools.json'),e=read('site/src/i18n/time-tracking-tools-en.json'),p=c.products.find(x=>x.id==='toggl');
 assert.equal(p.name,'Toggl');assert.equal(p.prices[1].price,'108');assert.equal(p.prices[2].price,'192');
 assert.match(p.summary,/2026-12-04 起为新用户默认旗舰/);assert.match(p.price_summary,/具体新价未公开确认/);assert.match(p.free_tier_limits,/活跃付费 Track 组织/);assert.match(p.free_tier_limits,/后写覆盖并传播删除/);assert.match(p.free_tier_limits,/解锁后不自动补同步/);assert.match(p.free_tier_limits,/附加模块价格不变/);
 assert.match(e[p.free_tier_limits],/last-write-wins and propagates deletions/);assert.match(e[p.free_tier_limits],/first renewal on or after that date/);assert(p.sources.includes('https://docs.toggl.com/toggl-prices-are-changing-from-february-1-2027'));
});
