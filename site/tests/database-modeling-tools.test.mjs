import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/database-modeling-tools.json'),e=json('site/src/i18n/database-modeling-tools-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('database modeling distinguishes free design from live engineering and data exposure',()=>{
 const [p,d,b,r,h,s]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['pgmodeler','dbschema','dbdiagram','drawsql','chartdb','sqldbm']);
 assert.equal(p.features.live_reverse.value,'paid');assert.match(p.free_tier_limits,/不再沿用 1.2.3/);assert.match(p.free_tier_limits,/税费和当前结算未核实/);assert.equal(p.latest_release,'2.0.1');
 assert.equal(d.features.live_reverse.value,'yes');assert.match(d.free_tier_limits,/不能打开或保存设计文件/);assert.match(d.features.privacy.note,/数据库修改每次询问/);assert.deepEqual(d.prices.filter(x=>x.period==='year').map(x=>x.price),['75','120']);
 assert.match(b.free_tier_limits,/免费新图默认私有/);assert.equal(b.open_source,false);assert.deepEqual(b.prices.filter(x=>x.period==='year').map(x=>x.price),['96','900']);assert.match(b.free_tier_limits,/活动日志\/IP 白名单仍在计划/);
 assert.match(r.free_tier_limits,/匿名 MCP 不是本地画布/);assert.match(r.free_tier_limits,/未打开30天过期/);assert.equal(r.features.live_reverse.value,'no');assert.deepEqual(r.prices.filter(x=>x.period==='year').map(x=>x.price),['171','531','1790']);
 assert.equal(h.open_source,true);assert.match(h.free_tier_limits,/比较表0不一致/);assert.match(h.features.privacy.note,/VITE_DISABLE_ANALYTICS=true/);assert.match(h.free_tier_limits,/清理数据会丢图/);
 assert.match(s.free_tier_limits,/不能当免费完全自建/);assert.equal(s.features.local.value,'partial');assert.match(s.features.privacy.note,/schema USAGE/);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.ok(p.sources.length>=5&&p.sources.every(u=>u.startsWith('https://')));if(p.github_url){assert.ok(p.github_stars>0);assert.match(p.latest_release_date,/^2026-\d\d-\d\d \d\d:\d\d$/)}else{assert.equal(p.latest_release_date,null);assert.equal(p.github_stars,null)}assert.equal(logos[p.id],undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)]){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"api-gateways", "api-documentation-tools"(?:, "headless-commerce")?(?:, "mobile-screen-mirroring")?, "database-modeling-tools"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-database-modeling-notes/);
});
