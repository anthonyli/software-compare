import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
const c = JSON.parse(fs.readFileSync(new URL('../../categories/database-clients.json', import.meta.url), 'utf8'));
test('TablePlus separates indefinite limited use, desktop purchase and the update term',()=>{
 const p = c.products.find(p=>p.id==='tableplus');
 assert(p);
 assert.deepEqual(p.platforms,['Windows','macOS','Linux']);
 assert.match(p.free_tier_limits,/可长期使用.*2 个标签页.*2 个工作区窗口.*2 个高级筛选条件.*Windows 版没有高级筛选/);
 assert.match(p.free_tier_limits,/关闭崩溃报告需许可证.*仅在含更新期间有效/);
 assert.match(p.price_summary,/一次买断.*不自动续费.*最后版本/);
 assert.deepEqual(p.prices.map(r=>[r.plan,r.price,r.currency,r.period]),[['Basic','99','USD','lifetime'],['Standard','129','USD','lifetime'],['Team','237','USD','lifetime']]);
 assert.match(p.prices[2].note,/每台 \$79，至少 3 台/);
});
