import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/international-payments.json'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/public-content-en.json'),...read('site/src/i18n/lemon-migration-en.json'),...read('site/src/i18n/international-payments-en.json')};const p=Object.fromEntries(c.products.map(p=>[p.id,p]));
test('payment products have complete sourced eligibility rows',()=>{assert.equal(c.products.length,9);for(const p of c.products){assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());assert.equal(p.collected_at,p.id==='polar'?'2026-12-07':p.id==='waffo-pancake'?'2026-12-05':['stripe-managed-payments','lemon-squeezy'].includes(p.id)?'2026-12-11':'2026-11-16');assert(p.sources.length>=5);assert.equal(p.pricing_model,'付费');assert.match(p.free_tier_limits,/买家可支付不代表卖家可开户/);assert.match(p.free_tier_limits,/所得税/);}});
test('transaction rates carry units without duplicate currency prefixes or monthly billing',()=>{for(const p of c.products.filter(p=>p.id!=='waffo-pancake')){assert.equal(p.prices.length,1);assert.equal(p.prices[0].currency,null);if(p.id==='stripe-managed-payments')assert.equal(p.prices[0].price,'3.5% + 支付处理费');else assert.match(p.prices[0].price,/% \+ (USD|HKD) /);assert.equal(p.prices[0].period,'成功交易');}assert.equal(p['dodo-payments'].prices[0].price,'4% + USD 0.40');assert.match(p['dodo-payments'].prices[0].note,/1.5%.*0.5%/);assert.match(p['dodo-payments'].prices[0].note,/PayPal\/BNPL 另加 3%/);assert.match(p['dodo-payments'].prices[0].plan,/不含PayPal\/BNPL加项/);assert.equal(p.creem.prices[0].price,'3.9% + USD 0.40');assert.match(p['stripe-payments'].prices[0].note,/香港.*不是大陆/);});
test('mainland merchant eligibility is not inferred from buyer reach',()=>{assert.equal(p['lemon-squeezy'].features.cn_individual.value,'no');assert.equal(p['lemon-squeezy'].features.cn_business.value,'no');assert.equal(p['stripe-payments'].features.mor.value,'no');assert.match(p['stripe-payments'].features.mor.note,/Managed Payments/);for(const id of ['dodo-payments','creem','paddle'])assert.equal(p[id].features.cn_individual.value,'partial');assert.equal(p['stripe-payments'].features.cn_individual.value,'no');});
test('payout holds, limits and supplemental fees remain explicit',()=>{assert.match(p.creem.free_tier_limits,/7–12天/);assert.match(p.creem.free_tier_limits,/50 USD\/EUR/);assert.match(p.creem.free_tier_limits,/每笔5万CNY/);assert.match(p['lemon-squeezy'].free_tier_limits,/13 天/);assert.match(p['dodo-payments'].free_tier_limits,/最低可设50/);assert.match(p.paddle.free_tier_limits,/15日前/);});
test('every Chinese payment field has an English translation',()=>{const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);});

test('Lemon Squeezy separates closed sign-ups from existing-store wind-down',()=>{
  const lemon=p['lemon-squeezy'];
  assert.equal(lemon.maintenance_status,'停止新注册');
  assert.equal(lemon.features.recurring.value,'partial');
  assert.match(lemon.summary,/2027 年 3 月 31 日.*订阅续费/);
  assert.match(lemon.free_tier_limits,/已向符合条件的现有店铺开放.*1 月中旬启动.*3 月 31 日.*不延期/);
  assert.match(lemon.features.recurring.note,/PayPal.*不能直接.*重新订阅.*印度发行的卡.*重新授权/);
  assert.match(en[lemon.features.recurring.note],/cannot move directly.*India-issued cards need reauthorization/);
  assert.ok(lemon.sources.includes('https://docs.lemonsqueezy.com/migration/guide/faqs'));
  assert.match(lemon.free_tier_limits,/低于通常门槛/);
  assert.ok(lemon.sources.includes('https://docs.lemonsqueezy.com/migration/faq'));
});

test('Stripe Managed Payments is not ordinary Stripe Payments or an all-in rate', () => {
 const managed = p['stripe-managed-payments'];
 assert.equal(managed.features.mor.value, 'yes');
 assert.equal(managed.features.cn_individual.value, 'no');
 assert.equal(managed.features.cn_business.value, 'no');
 assert.match(managed.features.cn_business.note, /中国香港在列.*审核/);
 for (const key of ['payouts','alipay','wechat_pay']) assert.equal(managed.features[key].value, 'unknown');
 assert.match(managed.price_summary, /含适用间接税.*3\.5%.*另加.*Billing/);
 assert.match(managed.free_tier_limits, /已向符合条件的现有店铺开放.*PayPal 订阅需重新购买.*授权密钥不会一并迁移.*旧结账链接也不会自动跳转/);
 assert.match(en[managed.free_tier_limits], /eligible existing stores.*not transferred.*do not redirect automatically/);
 assert.match(fs.readFileSync(new URL('../src/i18n/index.ts', import.meta.url),'utf8'), /Object.assign\(PUBLIC_CONTENT, lemonMigrationEn\)/);
});

test('Waffo Pancake separates payment charges, withdrawals and merchant eligibility',()=>{
 const w=p['waffo-pancake'];
 assert.deepEqual(w.prices.map(({price,currency,period})=>[price,currency,period]),[['3.9%',null,'成功交易'],['3.9% + USD 0.50',null,'成功交易']]);
 assert.match(w.price_summary,/提现另收 1%.*最低 10 美元/);
 assert.match(w.free_tier_limits,/10 个香港工作日.*单笔申请须超过 10 美元/);
 assert.match(en[w.features.cn_business.note],/company bank accounts are in beta/);
 assert.match(en[w.features.payouts.note],/bank cards or Alipay, with USD settlement/);
 assert.match(w.features.wechat_pay.note,/每自然月累计最多 1,000 元人民币.*不支持订阅/);
 assert.match(w.features.alipay.note,/单笔最高 30 万元人民币.*不支持订阅/);
 assert.equal(w.features.mor.value,'yes');
 assert.equal(w.features.recurring.value,'yes');
});

test('Polar separates mainland seller eligibility, buyer wallets and card renewals',()=>{
 const v=p.polar;
 assert.deepEqual(Object.values(v.features).map(({value})=>value),['yes','no','no','yes','yes','yes','partial','partial']);
 assert.match(v.features.cn_individual.note,/中国大陆不在.*香港、澳门在列/);
 assert.match(v.features.payouts.note,/7 天.*最低余额 10 美元.*4–7 个工作日/);
 assert.match(v.features.recurring.note,/信用卡和借记卡支持订阅/);
 for(const key of ['alipay','wechat_pay']){
  assert.match(v.features[key].note,/CNY 或 USD 一次性.*不支持订阅/);
  assert.match(en[v.features[key].note],/one-time purchases in CNY or USD.*subscriptions are not supported/);
 }
 assert.match(v.price_summary,/每月 20 美元.*旧 Early Member.*不能恢复旧费率/);
});

test('Dodo distinguishes live mode, payment approval and actual payout', () => {
 const d = p['dodo-payments'];
 assert.match(d.features.review.note, /进入正式模式，但全部必填核验表单获批后才可收正式付款.*合规监控审核/);
 assert.match(d.features.payouts.note, /余额达到门槛且到达计划日才会发起打款.*不等于银行入账/);
 assert.match(en[d.features.review.note], /accepting live payments requires approval.*Monitoring Review/);
 assert.match(en[d.features.payouts.note], /scheduled payout date.*does not confirm bank receipt/);
 assert.ok(d.sources.includes('https://docs.dodopayments.com/miscellaneous/verification-process'));
 assert.ok(d.sources.includes('https://docs.dodopayments.com/features/payouts/payout-structure'));
});
