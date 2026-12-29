import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/self-hosted-dns.json'),en=read('site/src/i18n/self-hosted-dns-en.json');
const [p,a,b,t,u]=c.products;
test('self-hosted DNS distinguishes forwarding, independent recursion, and encryption',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['pi-hole','adguard-home','blocky-dns','technitium-dns-server','unbound-dns']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(p.open_source,true);assert.equal(p.pricing_model,'完全免费');assert(p.sources.length>=4)}
 assert.equal(p.license,'EUPL-1.2');assert.match(p.free_tier_limits,/FTL v6\.9\.1/);assert.equal(p.features.full_recursion.value,'partial');assert.equal(p.features.encrypted_upstream.value,'partial');assert.match(p.free_tier_limits,/91 天/);
 assert.match(a.features.dnssec_validation.note,/上游 DO 标记，不能等同本地独立验证/);assert.equal(a.features.full_recursion.value,'no');
 assert.equal(b.features.full_recursion.value,'no');assert.match(b.free_tier_limits,/dnstap 导出完整查询\/响应与客户端标识/);assert.match(b.features.dnssec_validation.note,/默认 false/);
 assert.equal(t.features.full_recursion.value,'yes');assert.equal(t.features.dnssec_validation.value,'yes');assert.match(t.free_tier_limits,/开放递归解析器/);
 assert.equal(u.features.full_recursion.value,'yes');assert.equal(u.features.network_filter.value,'partial');assert.match(u.features.encrypted_client.note,/HTTP\/2/);
});
test('self-hosted DNS translations and verified and default logos',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(y=>y.note),...Object.values(p.features).map(y=>y.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const logos=read('site/src/lib/product-logo-sources.json');for(const p of c.products)assert.equal(logos[p.id],p.id==='pi-hole'?"https://wp-cdn.pi-hole.net/wp-content/uploads/2016/12/Vortex-R.png":undefined);
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/public-dns-resolvers", "self-hosted-dns", "http-debugging"/);
});
