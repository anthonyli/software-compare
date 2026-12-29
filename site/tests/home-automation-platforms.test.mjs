import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/home-automation-platforms.json'),e=json('site/src/i18n/home-automation-platforms-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('smart home automation distinguishes local runtime, bridge roles, radio hardware and remote licensing',()=>{
 const [ha,oh,hb,io,d,hy]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['home-assistant','openhab','homebridge','iobroker','domoticz','homey-self-hosted']);
 assert.equal(ha.license,'Apache-2.0');assert.match(ha.free_tier_limits,/取消后本地核心继续运行/);assert.equal(ha.prices.find(p=>p.period==='year').price,'65');assert.match(ha.features.matter.note,/不代表 Matter 桥接/);
 assert.equal(oh.license,'EPL-2.0');assert.match(oh.free_tier_limits,/Java 21/);assert.match(oh.features.remote.note,/myopenHAB/);
 assert.equal(hb.features.matter.value,'partial');assert.match(hb.features.rules.note,/控制器/);assert.match(hb.features.backup.note,/非 npm/);
 assert.match(io.free_tier_limits,/免费许可限私用且启动需联网验证/);assert.match(io.free_tier_limits,/到期不影响本地自动化/);assert.equal(io.prices.find(p=>p.plan==='远程访问年付').price,'59.99');assert.match(io.features.backup.note,/分别配置/);
 assert.equal(d.features.matter.value,'unknown');assert.equal(d.features.backup.value,'partial');
 assert.equal(hy.open_source,false);assert.equal(hy.latest_release,'v13.6.1');assert.match(hy.free_tier_limits,/订阅失效服务器下线/);assert.match(hy.features.zigbee_zwave.note,/不支持 USB 无线棒/);assert.match(hy.free_tier_limits,/中国大陆.*未核实/);assert.equal(hy.prices.find(p=>p.plan==='永久许可').price,'149');
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.ok(p.sources.length>=3&&p.sources.every(u=>u.startsWith('https://')));if(p.github_url){assert.ok(p.github_stars>0);assert.match(p.latest_release_date,/^2026-\d\d-\d\d \d\d:\d\d$/)}else assert.equal(p.github_stars,null);if(p.id!=='openhab')assert.equal(logos[p.id],p.id==='iobroker'?"https://raw.githubusercontent.com/ioBroker/ioBroker/6adbefb48a89fe38fb3dd0f12c1d8a003f9eb63e/img/logos/ioBroker_Logo_512px.png":undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,p.pricing_model,...p.prices.flatMap(x=>[x.plan,x.note].filter(Boolean)),...Object.values(p.features).map(x=>x.note)]) {assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.equal(logos.openhab,'https://www.openhab.org/openHAB-logo.zip');assert.equal(createHash('sha256').update(fs.readFileSync(new URL('../public/product-logos/openhab.webp',import.meta.url))).digest('hex'),'9019e550ef5a90993517313d7b0f2f1eff9beb5bacf8051381fc234e3440e6aa');
 assert.match(read('site/src/config.ts'),/"telegram-desktop-clients", "home-automation-platforms"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-home-automation-notes/);
 for(const n of ['wash','dots','soft'])assert.ok(read('site/public/categories/home-automation-platforms.svg').includes('id="'+n+'-home-automation-platforms"'));
});
