import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/overseas-vps.json'),e=json('site/src/i18n/overseas-vps-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('VPS comparisons distinguish power-off, retained resources, IPv4 and regional transfer',()=>{
 const [l,ec,docean,h,v,a]=c.products;assert.deepEqual(c.products.map(p=>p.id),['amazon-lightsail','amazon-ec2','digitalocean-droplets','hetzner-cloud','vultr-cloud-compute','akamai-linode']);
 assert.deepEqual(c.products.map(p=>p.features.stop_compute.value),['no','yes','no','no','no','no']);
 assert.deepEqual(c.products.map(p=>p.features.inbound_free.value),['no','yes','yes','yes','yes','yes']);
 assert.equal(l.prices[0].price,'5');assert.equal(l.prices[1].price,'7');assert.equal(l.prices[2].price,'3.50');assert.match(l.features.transfer.note,/孟买.*减半/);assert.match(l.features.included_ipv4.note,/未绑定超过 1 小时收费/);
 assert.match(ec.price_summary,/仅计算，不是当前所有区最低价/);assert.match(ec.features.stop_compute.note,/EBS、Elastic IP 等保留资源仍付费/);assert.equal(ec.prices[1].price,'0.005');assert.match(ec.features.transfer.note,/非每台独享/);
 assert.equal(docean.features.monthly_cap.value,'partial');assert.match(docean.free_tier_limits,/\$5 赠金有效 90 天/);assert.match(docean.features.snapshots.note,/仍收费/);assert.match(docean.features.smtp.note,/25\/465\/587/);
 assert.equal(h.prices[0].price,'以选区报价为准');assert.equal(h.features.included_ipv4.value,'no');assert.match(h.features.transfer.note,/提醒不是硬上限/);assert.match(h.features.auto_backup.note,/随服务器删除/);
 assert.equal(v.features.included_ipv4.value,'unknown');assert.equal(v.prices[0].price,'0.005');assert.match(v.features.monthly_cap.note,/VX1\/GPU 730/);assert.equal(a.prices[0].price,'5');assert.match(a.features.monthly_cap.note,/额外 IPv4 按实际小时无月上限/);
 for(const p of c.products){assert.equal(p.open_source,false);assert.equal(p.github_url,null);assert.equal(p.github_stars,null);assert.equal(p.latest_release,null);assert.equal(p.pricing_model,'按量付费');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(logos[p.id],undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"web-hosting", "overseas-vps", "http-web-servers"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-overseas-vps-notes/);
});
