import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/uptime-monitoring.json'),en=read('site/src/i18n/uptime-monitoring-en.json');
const [k,u,b,o,s]=c.products;
test('monitoring products distinguish check paths, periods and status-page entitlements',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['uptime-kuma','uptimerobot','better-stack-uptime','openstatus','statuscake','atlassian-statuspage','instatus','cachet','cstate','upptime']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.equal(k.license,'MIT');assert.equal(k.latest_release,'2.5.13');assert.match(k.free_tier_limits,/缓存约 5 分钟/);assert.equal(k.features.self_host.value,'yes');
 assert.deepEqual(u.prices.map(p=>p.price),['免费','144','468','948','询价']);assert.match(u.free_tier_limits,/比 Free 项数少/);assert.equal(u.features.ssl_expiry.value,'paid');assert.equal(u.features.page_subscribers.value,'paid');
 assert.match(b.free_tier_limits,/商业 Free 资格未确认/);assert.match(b.free_tier_limits,/US\$1\/100 分钟/);assert.equal(b.features.browser_check.value,'paid');
 assert.equal(o.license,'AGPL-3.0');assert.match(o.free_tier_limits,/第二个会被拒绝/);assert.match(o.free_tier_limits,/默认 Compose 的面板测试可能走 OpenStatus Cloud/);assert.equal(o.features.page_subscribers.value,'paid');
 assert.match(s.free_tier_limits,/独立 StatusCake Pages/);assert.equal(s.features.status_page.value,'partial');assert.equal(s.features.heartbeat.value,'yes');
 assert.match(s.free_tier_limits,/10 个 uptime\/5 分钟.*3 个 uptime\/5 分钟/);assert.match(s.features.ssl_expiry.note,/24 小时.*30 分钟/);
 assert.deepEqual(s.prices.slice(1,5).map(p=>[p.price,p.period]),[['24.49','month'],['244.92','year'],['79.99','month'],['799.92','year']]);
 assert.deepEqual(s.prices.slice(5,11).map(p=>[p.price,p.period]),[['14.95','month'],['149.52','year'],['49.95','month'],['499.56','year'],['249.96','month'],['2499.48','year']]);
 assert.match(s.free_tier_limits,/实际结账金额、币种和税费以官方为准/);assert(s.sources.includes('https://www.statuscake.com/statuscake-long-page/'));
});
test('monitoring notes and price boundaries remain public and bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 assert.match(c.notes,/StatusCake 官网主定价与注册推广页分别列 Free 10 项和 3 项/);assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-uptime-monitoring-notes/);
 for(const p of c.products){for(const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const d=formatPriceDisplay(p,'en');assert.equal(d.summary,en[p.price_summary]);for(const row of d.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('monitoring platform exact searches',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Uptime monitoring and status pages',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
});
