import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/domain-registration.json'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/domain-registration-en.json')};
test('domain registration has eight separately priced, sourced registrars',()=>{assert.equal(c.products.length,8);for(const p of c.products){assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());assert.equal(p.prices.length,3);assert.equal(p.collected_at,['dynadot-domains','namesilo-domains'].includes(p.id)?'2026-12-24':p.id==='spaceship-domains'?'2026-12-16':'2026-11-16');assert(p.sources.length>=4);assert.equal(p.features.register.value,'paid');if(!['dynadot-domains','namesilo-domains'].includes(p.id))assert.match(p.free_tier_limits,/信用卡要求未核实/);}});
test('domain price and DNS boundaries remain explicit',()=>{const p=Object.fromEntries(c.products.map(p=>[p.id,p]));assert.equal(p['cloudflare-registrar'].features.external_dns.value,'no');assert.deepEqual(p['namecheap-domains'].prices.map(p=>p.price),['12.28','20.18','12.48']);assert.match(p['aliyun-domains'].free_tier_limits,/每天 10 万次/);for(const id of ['aliyun-domains','tencent-domains'])assert(p[id].prices.every(p=>p.price==='未知'));});
test('all Chinese domain strings have English translations',()=>{const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);});
test('domain renewals distinguish payment from subscription and redemption fees',()=>{for(const p of c.products)assert.equal(p.pricing_model,'付费');const p=Object.fromEntries(c.products.map(p=>[p.id,p]));assert.match(p.porkbun.prices[1].note,/200，加正常续费/);assert.match(p['namecheap-domains'].prices[1].note,/89.98 已含续费.*90.18/);assert.match(p['cloudflare-registrar'].prices[1].note,/具体金额未知/);});

test('Cloudflare record capacity warns and blocks additions rather than billing overages',()=>{const p=c.products.find(p=>p.id==='cloudflare-registrar');assert.match(p.free_tier_limits,/85%/);assert.match(p.free_tier_limits,/不能通过控制台或 API 手动新增/);assert.match(p.free_tier_limits,/不是自动按超额加费/);assert(p.sources.includes('https://developers.cloudflare.com/dns/manage-dns-records/'));});

test('Spaceship totals include ICANN and separate redemption from renewal',()=>{
 const p=c.products.find(p=>p.id==='spaceship-domains');
 assert.deepEqual(p.prices.map(row=>Number(row.price)),[9.68,10.88,10.38]);
 assert.match(p.prices[1].note,/另列 USD 41\.40 恢复费，加普通续费/);
 assert.equal(p.features.external_dns.value,'yes');
 assert.equal(p.features.free_dns.value,'unknown');
 assert.equal(p.features.privacy.value,'yes');
 assert(p.sources.some(url=>url.includes('iana-number=3862')));
});

test('Dynadot standard prices and partner promotion are not conflated, restoration includes renewal',()=>{
 const p=c.products.find(p=>p.id==='dynadot-domains');
 assert.deepEqual(p.prices.map(x=>x.price),['11.62','11.62','11.62']);
 assert.match(p.prices[0].note,/USD 8.99.*合作注册商.*60 天.*无 DNSSEC.*不能更改隐私/);
 assert.match(p.prices[1].note,/USD 100.92，含一年续费/);
 assert.equal(p.features.external_dns.value,'yes');
 assert.match(p.free_tier_limits,/人民币支付宝.*不限信用卡/);
});
test('NameSilo distinguishes prefunded discounted rate, transfer, restrictive grace period and unknown restoration total',()=>{
 const p=c.products.find(p=>p.id==='namesilo-domains');
 assert.deepEqual(p.prices.map(x=>x.price),['19.99','19.99','11.50']);
 assert.match(p.price_summary,/0–99 活跃域名.*USD 12.00\/年/);
 assert.match(p.prices[1].note,/31–40 日暂停续费拍卖.*41–64 日才可能恢复.*未核实/);
 assert.match(p.free_tier_limits,/每域名最多 100 条.*每次预存至少 USD 50，非最低余额.*退出后 30 天/);
 assert.equal(p.features.external_dns.value,'yes');
});
