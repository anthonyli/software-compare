import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/http-web-servers.json'),en=json('site/src/i18n/http-web-servers-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('HTTP web servers separate core proxy, optional modules, commercial tiers and backend security',()=>{
 const [n,c,a,h,t,l,o]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['nginx-oss','caddy','apache-httpd','haproxy','traefik-proxy','lighttpd','openlitespeed']);
 assert.equal(n.features.active_health.value,'no');assert.equal(n.features.http3.value,'partial');assert.match(n.free_tier_limits,/1.31.11/);assert.equal(n.features.acme.value,'partial');
 assert.equal(c.features.tcp_proxy.value,'partial');assert.match(c.free_tier_limits,/不适用于动态 upstream/);
 assert.equal(a.features.acme.value,'partial');assert.equal(a.features.http3.value,'unknown');
 assert.match(h.free_tier_limits,/3.4.11/);assert.match(h.free_tier_limits,/active-active/);assert.equal(h.features.static_origin.value,'no');
 assert.equal(t.features.dynamic_discovery.value,'yes');assert.equal(t.features.static_origin.value,'no');assert.match(t.free_tier_limits,/api.insecure/);
 assert.match(l.free_tier_limits,/不支持后端 SSL\/TLS/);assert.equal(l.github_url,'https://github.com/lighttpd/lighttpd1.4');
 assert.equal(o.features.web_admin.value,'yes');assert.match(o.price_summary,/1 域名/);assert.equal(o.prices.find(x=>x.period==='year').price,'110');
 for(const p of cat.products){assert.equal(p.open_source,true);assert.equal(logo[p.id],p.id==="traefik-proxy"?"https://raw.githubusercontent.com/traefik/traefik/b66bd2d9997f3e101644213552880acd6442bf78/docs/content/assets/img/traefik.logo.png":p.id==="lighttpd"?"https://www.lighttpd.net/light_logo_icon.png":p.id==="apache-httpd"?"https://www.apache.org/logos/res/httpd/default.png":undefined);assert.deepEqual(Object.keys(p.features),cat.features.map(x=>x.key));for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(y=>y.note),...Object.values(p.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"web-hosting", "overseas-vps", "http-web-servers", "cdn-edge-security"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-http-web-servers-notes/);
});
