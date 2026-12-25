import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/public-service-tunnels.json'),e=read('site/src/i18n/public-service-tunnels-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('public and private connectivity, exact prices, quotas and licensing are distinct',()=>{
 const [a,n,t,f,z]=c.products;assert.deepEqual(c.products.map(p=>p.id),['cloudflare-tunnel','ngrok','tailscale-funnel','frp','zrok']);
 assert.equal(a.open_source,false);assert.equal(a.features.public_udp.value,'no');assert.equal(a.features.public_tcp.value,'partial');
 assert.match(a.free_tier_limits,/200 个同时进行请求/);assert.match(a.free_tier_limits,/不支持 SSE/);assert.match(a.free_tier_limits,/2026\.9\.2/);assert.match(a.free_tier_limits,/未删除的隧道仍计数/);assert.equal(a.prices.find(p=>p.plan==='Additional tunnel').price,'4.50');
 assert.equal(n.open_source,false);assert.equal(n.prices.find(p=>p.plan==='Hobbyist annual').price,'96');assert.equal(n.features.custom_domain.value,'paid');assert.match(n.free_tier_limits,/TCP 需绑卡验证/);assert.match(n.free_tier_limits,/20000|20,000/);assert.match(n.free_tier_limits,/攻击清洗前数据也可能计费/);assert.match(n.free_tier_limits,/Full Capture/);
 assert.equal(t.features.visitor_auth.value,'no');assert.equal(t.features.custom_domain.value,'no');assert.match(t.free_tier_limits,/6 个 tailnet 用户/);assert.match(t.free_tier_limits,/443\/8443\/10000/);assert.match(t.free_tier_limits,/任何持链接者可访问/);assert.equal(t.features.self_host.value,'no');
 assert.equal(f.open_source,true);assert.equal(f.features.self_host.value,'yes');assert.equal(f.features.public_udp.value,'yes');assert.match(f.free_tier_limits,/默认不验证服务端证书/);
 assert.equal(z.open_source,true);assert.equal(z.features.self_host.value,'yes');assert.equal(z.features.public_udp.value,'no');assert.equal(z.features.public_tcp.value,'no');assert.match(z.free_tier_limits,/5 GB 每日/);assert.match(z.free_tier_limits,/托管自有域名要求 Pro/);assert.match(z.free_tier_limits,/低层 TCP\/UDP 仅私有模式/);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert.equal(logos[p.id],undefined);for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(q=>q.note),...Object.values(p.features).map(q=>q.note)]){assert.equal(typeof e[x],'string');assert.doesNotMatch(e[x],/[\u4e00-\u9fff]/)}}
});
test('category in cloud infrastructure, all five distinct licensed product references, original cover present',()=>{
 const config=fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8');
 assert.match(config,/id: "cloud", name: "[^"]+", slugs: \[[^\]]*"public-service-tunnels"/);
 const cover=fs.readFileSync(new URL('../public/categories/public-service-tunnels.svg',import.meta.url),'utf8');assert.match(cover,/viewBox="0 0 480 260"/);
 assert.match(c.notes,/公开地址默认可能被任何人访问/);
});
