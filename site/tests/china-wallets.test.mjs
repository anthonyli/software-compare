import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/international-payments.json'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/public-content-en.json')},by=Object.fromEntries(c.products.map(p=>[p.id,p]));
test('wallet dimensions are complete, translated and distinguish mainland Alipay',()=>{assert.equal(c.features.length,8);assert.equal(c.features.find(f=>f.key==='alipay').label,'支付宝（大陆钱包）');for(const p of c.products)for(const k of ['alipay','wechat_pay']){assert(['partial','unknown'].includes(p.features[k].value));assert(en[p.features[k].note]);}assert.equal(by['dodo-payments'].features.alipay.value,'unknown');assert.equal(by.creem.features.wechat_pay.value,'unknown');for(const k of ['alipay','wechat_pay'])assert.equal(by['paypal-china'].features[k].value,'unknown');});
test('wallet restrictions retain amounts, approval, geography and recurring scope',()=>{assert.match(by['dodo-payments'].features.alipay.note,/AlipayHK.*不能等同大陆/);assert.match(by['dodo-payments'].features.wechat_pay.note,/USD 0.50.*CNY 4.*CNY 1000.*动态等值 USD.*Adaptive Currency/);assert.match(by.paddle.features.alipay.note,/审批.*CN.*CNY.*桌面及手机.*续费及扣款.*1600.*折扣前/);assert.match(by.paddle.features.wechat_pay.note,/仅桌面.*一次性.*不支持订阅/);for(const k of ['alipay','wechat_pay']){assert.match(by['lemon-squeezy'].features[k].note,/地点及设备.*不适用于订阅/);assert.match(by['stripe-payments'].features[k].note,/含香港，不含中国大陆/);if(k==='wechat_pay')assert.match(by['stripe-payments'].features[k].note,/标准能力.*单次.*循环付款仅私测.*off-session.*不保证资格.*Checkout 不支持订阅/);else assert.match(by['stripe-payments'].features[k].note,/标准公开能力.*单次.*邀测.*Alipay 单独批准.*不保证开通/);assert.match(by['stripe-payments'].features[k].note,/钱包费率另核/);assert.match(by['paypal-china'].features[k].note,/Braintree/);}});
// Frozen from main 2d99d0f, except the Dodo review/payout wording update (#1330).
// The Dodo milestones and Lemon Squeezy wind-down are covered by international-payments.test.mjs.
const originalHashes={"dodo-payments":"c84c360fe2d83c5fd3d475502760749102a85606887374e774bb43d1fb962d55","creem":"21ff961b0ee0607e989c7cf99fbebdbb722e8417c042d9341da7a207fea1b347","paddle":"ba42bb1079835ce9649c650ce1864a5cfc57168f1bcdeeca39db7579e09d1d08","stripe-payments":"c35f23eb285cf7be51abdfcdce4a13411b275a80289a1aec9f2160222b669c95","paypal-china":"f31ca46d7586f61d6d45abe99cac06960be2e8270deeb15cc7492054533519cf"};
test('pre-existing product records are unchanged except appended sources and wallet fields',()=>{for(const [id,expected] of Object.entries(originalHashes)){assert.ok(by[id],id);const copy=structuredClone(by[id]);delete copy.features.alipay;delete copy.features.wechat_pay;delete copy.sources;assert.equal(createHash('sha256').update(JSON.stringify(copy)).digest('hex'),expected,id);}});

test('Dodo Hong Kong Alipay and Creem standard Alipay have different eligible checkouts', () => {
 const d=by['dodo-payments'],c=by.creem;
 assert.equal(d.features.alipay.value,'unknown');
 assert.match(en[d.features.alipay.note], /one-time HKD.*Hong Kong billing address.*HKD 4.*Adaptive Currency.*mainland Alipay, which remains unverified/);
 assert.equal(c.features.alipay.value,'partial');
 assert.match(en[c.features.alipay.note], /globally for one-time payments only, not subscriptions or renewals.*lists Hong Kong Alipay HK separately/);
 assert(c.sources.includes('https://docs.creem.io/merchant-of-record/finance/payment-methods#currently-supported-payment-methods'));
});

test('Stripe Managed Payments does not inherit ordinary Stripe wallet ratings', () => {
 for (const k of ['alipay','wechat_pay']) {
  assert.equal(by['stripe-managed-payments'].features[k].value,'unknown');
  assert.equal(by['stripe-payments'].features[k].value,'partial');
 }
});
