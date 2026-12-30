import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/mac-battery-tools.json'),e=json('site/src/i18n/mac-battery-tools-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('Mac battery care compares documented charge-control boundaries, monitoring, current licensing, and trials',()=>{
 const [a,d,b,g,t,coco]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['macos-charge-limit','aldente','batfi','energiza','batt','coconutbattery']);
 assert.match(a.free_tier_limits,/Apple Silicon 与 macOS 26.4/);assert.match(a.free_tier_limits,/超过 5%/);assert.equal(a.features.below_80.value,'no');
 assert.equal(d.open_source,false);assert.match(d.free_tier_limits,/旧源码/);assert.match(d.free_tier_limits,/评估无固定时限.*限定用于评估.*不等于不受限制的长期生产使用/);assert.match(d.prices[0].note,/不限期评估/);assert.ok(d.sources.includes('https://apphousekitchen.com/wp-content/uploads/2025/03/AlDente-Free-License.pdf'));assert.match(d.features.privacy.note,/30天/);assert.deepEqual(d.prices.filter(x=>x.period==='year').map(x=>x.price),['11.49']);
 assert.equal(b.open_source,false);assert.equal(b.latest_release,'4.2.1');assert.match(b.free_tier_limits,/结束回退系统控制/);assert.match(b.features.privacy.note,/默认关闭/);assert.match(b.features.heat.note,/不一致/);
 assert.equal(g.latest_release,'1.3.8');assert.match(g.free_tier_limits,/30 天试用/);assert.deepEqual(g.prices.filter(x=>x.period==='year').map(x=>x.price),['9.99']);
 assert.equal(t.open_source,true);assert.equal(t.license,'GPL-2.0');assert.match(t.features.sleep.note,/仅清醒工作/);assert.equal(t.features.below_80.value,'partial');
 assert.equal(coco.features.charge_limit.value,'no');assert.equal(coco.features.other_devices.value,'yes');assert.match(coco.free_tier_limits,/结算不可用/);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.ok(p.sources.length>=3&&p.sources.every(u=>u.startsWith('https://')));if(p.github_url){assert.ok(p.github_stars>0);assert.match(p.latest_release_date,/^2026-\d\d-\d\d \d\d:\d\d$/)}else assert.equal(p.github_stars,null);assert.equal(logos[p.id],p.id==='energiza'?'https://appgineers.de/energiza/files/press-kit.zip':undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,p.pricing_model,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)]) {assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"mac-window-layouts", "mac-keep-awake", "mac-battery-tools"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-mac-battery-notes/);
 for(const n of ['wash','dots','soft'])assert.ok(read('site/public/categories/mac-battery-tools.svg').includes('id="'+n+'-mac-battery-tools"'));
});
