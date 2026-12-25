import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/public-dns-resolvers.json'),en=read('site/src/i18n/public-dns-resolvers-en.json');
const [cf,g,q,n,a,t,b]=c.products;
test('public DNS distinguishes endpoint variants, quotas and scoped billing',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['cloudflare-public-dns','google-public-dns','quad9-public-dns','nextdns','adguard-public-dns','tencent-dnspod-public-dns','alibaba-public-dns']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(p.open_source,false);assert(p.sources.length>=3)}
 assert.match(cf.free_tier_limits,/0\.05%/);assert.match(g.free_tier_limits,/24–48/);assert.match(q.free_tier_limits,/2026-06-15 起所有端点均做 DNSSEC/);
 assert.match(n.free_tier_limits,/继续解析但停止过滤，不自动计费/);assert.equal(n.prices[1].price,'19.90');assert.equal(n.prices[1].currency,'EUR');
 assert.match(a.free_tier_limits,/30 万请求\/月、5 设备、2 服务器、100 规则/);
 assert.match(t.free_tier_limits,/单域名限制 20 QPS，无 SLA/);
 assert.match(b.free_tier_limits,/若全加密实际 200 万次\/月/);assert.match(b.free_tier_limits,/CNY0\.20\/万实际请求/);
});
test('public DNS translations, placeholders and group',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(y=>y.note),...Object.values(p.features).map(y=>y.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const logos=read('site/src/lib/product-logo-sources.json');for(const p of c.products)assert.equal(logos[p.id],undefined);
 const config=fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8');
 const group=config.match(/id: "network", name: "[^"]+", slugs: \[([^\]]+)\]/)?.[1];
 assert(group,'network group');
 assert(group.includes('"public-dns-resolvers"'));
});
