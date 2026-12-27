import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/overseas-vps.json'),e=json('site/src/i18n/overseas-vps-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('VPS comparisons distinguish power-off, retained resources, IPv4 and regional transfer',()=>{
 const [l,ec,docean,h,v,a]=c.products;assert.deepEqual(c.products.slice(0,6).map(p=>p.id),['amazon-lightsail','amazon-ec2','digitalocean-droplets','hetzner-cloud','vultr-cloud-compute','akamai-linode']);
 assert.deepEqual(c.products.slice(0,6).map(p=>p.features.stop_compute.value),['no','yes','no','no','no','no']);
 assert.deepEqual(c.products.slice(0,6).map(p=>p.features.inbound_free.value),['no','yes','yes','yes','yes','yes']);
 assert.equal(l.prices[0].price,'5');assert.equal(l.prices[1].price,'7');assert.equal(l.prices[2].price,'3.50');assert.match(l.features.transfer.note,/孟买.*减半/);assert.match(l.features.included_ipv4.note,/未绑定超过 1 小时收费/);
 assert.match(ec.price_summary,/仅计算，不是当前所有区最低价/);assert.match(ec.features.stop_compute.note,/EBS、Elastic IP 等保留资源仍付费/);assert.equal(ec.prices[1].price,'0.005');assert.match(ec.features.transfer.note,/非每台独享/);
 assert.equal(docean.features.monthly_cap.value,'partial');assert.match(docean.free_tier_limits,/\$5 赠金有效 90 天/);assert.match(docean.features.snapshots.note,/仍收费/);assert.match(docean.features.smtp.note,/25\/465\/587/);
 assert.equal(h.prices[0].price,'以选区报价为准');assert.equal(h.features.included_ipv4.value,'no');assert.match(h.features.transfer.note,/提醒不是硬上限/);assert.match(h.features.auto_backup.note,/随服务器删除/);
 assert.equal(v.features.included_ipv4.value,'unknown');assert.equal(v.prices[0].price,'0.005');assert.match(v.features.monthly_cap.note,/VX1\/GPU 730/);assert.equal(a.prices[0].price,'5');assert.match(a.features.monthly_cap.note,/额外 IPv4 按实际小时无月上限/);
 for(const p of c.products){assert.equal(p.open_source,false);assert.equal(p.github_url,null);assert.equal(p.github_stars,null);assert.equal(p.latest_release,null);assert.equal(p.pricing_model,'按量付费');assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(logos[p.id],undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)].filter(Boolean)){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"web-hosting", "overseas-vps", "http-web-servers"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-overseas-vps-notes/);
});

test('extended VPS catalog separates free computing from IPv4, regional subscriptions and retained backups',()=>{
 const [o,g,z,h,a,t]=c.products.slice(6);
 assert.deepEqual(c.products.slice(6).map(p=>p.id),['oracle-cloud-compute','google-compute-engine','azure-virtual-machines','ovhcloud-vps','alibaba-cloud-simple-application-server','tencent-cloud-lighthouse']);
 assert.equal(new Set(c.products.map(p=>p.id)).size,12);
 assert.match(o.free_tier_limits,/1,500\/9,000/);assert.match(o.free_tier_limits,/3,000\/18,000/);assert.match(o.free_tier_limits,/持续 7 天可能被回收/);assert.equal(o.features.stop_compute.value,'partial');
 assert.equal(g.features.included_ipv4.value,'no');assert.match(g.free_tier_limits,/1 小时\/月\/账户/);assert.match(g.free_tier_limits,/200 GiB\/月\/账户/);assert.equal(g.prices[2].price,'0.005');assert.match(g.features.stop_compute.note,/静态 IP 仍收费/);
 assert.match(z.free_tier_limits,/750h\/月 12 个月/);assert.match(z.features.stop_compute.note,/Stopped \(Allocated\).*Stopped \(Deallocated\)/);assert.equal(z.features.included_ipv4.value,'no');
 assert.equal(h.prices[0].price,'4.54');assert.match(h.features.transfer.note,/500 GB.*1 TB.*3 TB.*10 Mbps/);assert.match(h.features.stop_compute.note,/默认自动续费/);assert.match(h.features.smtp.note,/Local Zones/);
 assert.match(a.price_summary,/旧公开价表/);assert.match(a.features.transfer.note,/旧配额包仅出站超量/);assert.match(a.features.snapshots.note,/15/);assert.match(a.free_tier_limits,/中国站账户及结算独立/);
 assert.equal(t.prices[0].price,'4.20');assert.equal(t.prices[1].price,'5');assert.equal(t.prices[2].price,'6');assert.match(t.features.snapshots.note,/10 或 20/);assert.match(t.free_tier_limits,/自动还款/);assert.match(t.features.smtp.note,/不支持解封/);
 for(const p of c.products.slice(6)){assert.ok(p.sources.length>=8);assert.ok(p.sources.every(x=>x.startsWith('https://')));for(const x of p.prices){assert.equal(typeof e[x.plan],'string',x.plan);assert.equal(typeof e[x.price] === 'string' || /^\d+(?:\.\d+)?$/.test(x.price),true,x.price)}}
});
