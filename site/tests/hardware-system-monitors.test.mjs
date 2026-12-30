import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/hardware-system-monitors.json'),e=json('site/src/i18n/hardware-system-monitors-en.json'),mac=json('categories/mac-utilities.json'),logos=json('site/src/lib/product-logo-sources.json');
test('hardware and resource monitors preserve license, cloud, sensor and hardware boundaries',()=>{
 const [h,hw,l,b,g,mc,s,i,ss]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['hwinfo','hwmonitor','libre-hardware-monitor','btop','glances-monitor','mission-center','mac-stats','istat-menus','system-stats-cloud']);
 assert.match(h.free_tier_limits,/商用仅允许 14 天评估/);assert.match(h.features.remote.note,/12 小时/);assert.match(h.free_tier_limits,/维护到期前发布的版本可永久运行/);assert.equal(h.prices[1].price,'29');
 assert.equal(hw.prices[1].price,'19.95');assert.equal(hw.prices[2].price,'34.95');assert.match(hw.free_tier_limits,/ARM64 1.06/);assert.equal(hw.features.remote.value,'paid');
 assert.match(l.free_tier_limits,/稳定桌面版 Linux 支持/);assert.equal(l.license,'MPL-2.0');assert.match(l.features.remote.note,/Remote Web Server/);
 assert.match(b.free_tier_limits,/预编译 Linux 二进制不含 GPU/);assert.equal(b.features.gpu.value,'partial');
 assert.match(g.free_tier_limits,/Python 3.11\+/);assert.match(g.features.remote.note,/\/api\/5/);assert.equal(g.license,'LGPL-3.0-only');
 assert.equal(mc.source_repo_url,'https://gitlab.com/mission-center-devs/mission-center');assert.equal(mc.github_url,null);
 assert.match(s.free_tier_limits,/上传指标/);assert.equal(s.pricing_model,'完全免费');assert.equal(ss.open_source,false);assert.match(ss.free_tier_limits,/3 台主机/);assert.match(ss.free_tier_limits,/到期自动回免费/);assert.match(ss.free_tier_limits,/25 主机/);assert.equal(ss.prices[2].price,'60');assert.equal(ss.features.sensors.value,'paid');
 for(const p of [s,i]){const old=mac.products.find(x=>x.id===p.id);assert.ok(old);for(const k of ['official_url','github_url','license','pricing_model','latest_release','latest_release_date','price_summary','free_tier_limits','prices'])assert.deepEqual(p[k],old[k],p.id+': '+k);assert.notDeepEqual(p.features,old.features);assert.ok(logos[p.id]);}
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.ok(p.sources.length>=4&&p.sources.every(u=>u.startsWith('https://')));if(p.github_url){assert.ok(p.github_stars>0);assert.match(p.latest_release_date,/^2026-\d\d-\d\d \d\d:\d\d$/)}else assert.equal(p.github_stars,null);if(!['mac-stats','istat-menus','btop'].includes(p.id))assert.equal(logos[p.id],undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,p.pricing_model,...p.prices.flatMap(x=>[x.plan,x.note].filter(Boolean)),...Object.values(p.features).map(x=>x.note)]) {assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"mac-battery-tools", "hardware-system-monitors"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-hardware-monitor-notes/);
 for(const n of ['wash','dots','soft'])assert.ok(read('site/public/categories/hardware-system-monitors.svg').includes('id="'+n+'-hardware-system-monitors"'));
});
