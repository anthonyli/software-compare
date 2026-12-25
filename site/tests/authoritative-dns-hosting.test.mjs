import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/authoritative-dns-hosting.json'),en=read('site/src/i18n/authoritative-dns-hosting-en.json');
const [f,a,g,m,t,b,d]=c.products;
test('authoritative DNS hosting records pricing units and distinct service limits',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['cloudflare-authoritative-dns','amazon-route-53','google-cloud-dns','azure-authoritative-dns','tencent-dnspod-authoritative','aliyun-authoritative-dns','cloudns']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.equal(p.open_source,false);assert(p.sources.length>=4)}
 assert.match(f.free_tier_limits,/新建免费区每区 200 条记录/);assert.match(f.free_tier_limits,/辅助 AXFR\/IXFR 仅 Enterprise/);
 assert.equal(a.prices[0].price,'0.50');assert.match(a.free_tier_limits,/AZ Affinity 公网\/私有均 \$2\.40\/百万/);assert.match(a.free_tier_limits,/公网查询仍计费/);
 assert.equal(g.prices[0].price,'0.20');assert.match(g.free_tier_limits,/公网 ALIAS 为 Preview/);assert.match(g.free_tier_limits,/与 DNSSEC 不兼容/);
 assert.equal(m.features.secondary_dns.value,'no');assert.match(m.free_tier_limits,/默认 Azure 递归解析器不做 DNSSEC 验证/);assert.match(m.free_tier_limits,/查询计入 Traffic Manager/);
 assert.equal(t.prices[1].currency,'CNY');assert.equal(t.prices[1].price,'188');assert.match(t.free_tier_limits,/新购优惠不等于续费价/);
 assert.equal(b.prices[2].price,'1168');assert.match(b.free_tier_limits,/企业旗舰 base ¥568，防御必选/);assert.match(b.free_tier_limits,/可能自动创建独立计费 GTM/);
 assert.equal(d.prices[1].price,'35.40');assert.equal(d.prices[1].period,'year');assert.match(d.free_tier_limits,/无查询超过 30 天/);assert.match(d.free_tier_limits,/所有 NS 必须指向 ClouDNS/);
});
test('authoritative DNS translations and default exact product marks',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(y=>y.note),...Object.values(p.features).map(y=>y.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const logos=read('site/src/lib/product-logo-sources.json');for(const p of c.products)assert.equal(logos[p.id],undefined);
 const config=fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8');
 const group=config.match(/id: "cloud", name: "[^"]+", slugs: \[([^\]]+)\]/)?.[1];
 assert(group && group.includes('"authoritative-dns-hosting"'));
});
