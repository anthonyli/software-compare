import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = file => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
const category = JSON.parse(read('../../categories/object-storage.json'));
const dict = JSON.parse(read('../src/i18n/object-storage-en.json'));
const [r2, b2, spaces, wasabi, scaleway] = category.products;

test('object storage is grouped with cloud infrastructure and has bilingual comparison rows', () => {
  assert.match(read('../src/config.ts'), /id: "cloud"[^\n]+"object-storage"/);
  assert.match(read('../src/i18n/index.ts'), /\.\.\.objectStorageEn/);
  const labels = read('../src/i18n/labels.ts');
  assert.match(labels, /"object-storage": \{ zh: "对象存储", en: "Object storage" \}/);
  const keys = category.features.map(f => f.key).sort();
  assert.equal(keys.length, new Set(keys).size);
  for (const k of keys) assert.ok(labels.includes(`"object-storage:${k}"`));
  const check = value => {
    if (typeof value === 'string' && /[\u4e00-\u9fff]/.test(value)) {
      assert.ok(dict[value] && !/[\u4e00-\u9fff]/.test(dict[value]), `Missing English for: ${value}`);
    } else if (value && typeof value === 'object') {
      for (const child of Object.values(value)) check(child);
    }
  };
  check(category);
  assert.deepEqual(category.products.map(p => p.id), ['cloudflare-r2', 'backblaze-b2', 'digitalocean-spaces', 'wasabi', 'scaleway-object-storage']);
  for (const p of category.products) {
    assert.deepEqual(Object.keys(p.features).sort(), keys);
    assert.equal(p.features.s3_compat.value, 'partial');
    assert.ok(p.sources.length >= 3);
  }
});

test('object storage separates current rates, included allowances, and egress overage', () => {
  assert.equal(r2.prices[0].price, '0.015');
  assert.match(r2.prices[0].note, /2027-01-01.*0\.0185.*2027-03-15/);
  assert.match(r2.free_tier_limits, /10 GB·月.*100 万 A 类.*1,000 万 B 类/);
  assert.equal(r2.features.public_egress.value, 'yes');
  assert.match(r2.features.request_fees.note, /4\.50.*0\.36/);
  assert.equal(b2.prices[0].price, '6.95');
  assert.match(b2.features.public_egress.note, /3 倍月均存储.*0\.01/);
  assert.match(b2.features.request_fees.note, /2,500.*0\.004/);
  assert.equal(spaces.prices[0].price, '5');
  assert.equal(spaces.features.included_storage.value, 'paid');
  assert.match(spaces.features.public_egress.note, /1,024 GiB.*CDN 与源站流量共用/);
  assert.match(spaces.prices[0].note, /GiB·月 0\.02.*GiB 0\.01/);
});

test('object storage separates signup, public buckets, and activation requirements', () => {
  assert.match(r2.free_tier_limits, /后台须完成订阅开通.*通过 CLI 开通要求邮箱已验证.*付款方式/);
  assert.match(dict[r2.free_tier_limits], /CLI activation requires a verified email.*payment method/);
  assert.ok(r2.sources.some(s => s.includes('activate-pay-as-you-go-cli-mcp')));
  assert.match(b2.free_tier_limits, /注册入口无需信用卡.*首个公开桶需验证邮箱.*付款记录.*计入账户余额/);
  assert.match(dict[b2.free_tier_limits], /signup needs no credit card.*first public bucket requires a verified email/);
  assert.ok(b2.sources.some(s => s.includes('cloud-storage-create-and-manage-buckets')));
  assert.match(spaces.free_tier_limits, /无常设免费档.*有效付款方式.*支付宝（0 美元授权验证）.*未实测/);
  assert.match(dict[spaces.free_tier_limits], /valid payment method.*Alipay.*not tested/);
  assert.ok(spaces.sources.some(s => s.includes('manage-payment-methods')));
});

test('Wasabi distinguishes hot storage minimums, fair use, and public access', () => {
  assert.equal(wasabi.prices[0].price, '7.99');
  assert.match(wasabi.price_summary, /1 TB.*90 天/);
  assert.match(wasabi.free_tier_limits, /30 天免信用卡.*试用不能公开桶.*部分账号/);
  assert.equal(wasabi.features.public_egress.value, 'partial');
  assert.match(wasabi.features.public_egress.note, /月出站不高于活跃存储量.*限制或暂停/);
  assert.equal(wasabi.features.cold_tier.value, 'no');
});

test('Wasabi billing uses binary units and charges early deletion on top of the minimum', () => {
  assert.equal(wasabi.prices[0].period, 'TiB·月');
  assert.match(wasabi.prices[0].note, /1 TiB = 1,024 GiB/);
  assert.match(dict[wasabi.prices[0].note], /1 TiB \(1,024 GiB\).*decimal TB/);
  assert.match(wasabi.price_summary, /没有活跃对象.*最低月费之外另计.*覆盖旧对象/);
  assert.match(dict[wasabi.price_summary], /no active objects.*separate from the monthly minimum.*Overwrites in unversioned buckets/);
  assert.ok(wasabi.sources.some(s => s.endsWith('/billing-for-overwrites-and-deleted-storage')));
});

test('Scaleway separates trial storage, paid egress, and Glacier restores', () => {
  assert.equal(scaleway.features.included_storage.value, 'no');
  assert.equal(scaleway.features.public_egress.value, 'partial');
  assert.equal(scaleway.features.request_fees.value, 'no');
  assert.match(scaleway.free_tier_limits, /90 天.*750 GB.*有效信用卡/);
  assert.match(dict[scaleway.free_tier_limits], /90-day trial.*750 GB.*valid credit card/);
  assert.match(scaleway.features.public_egress.note, /每月 75 GB.*0\.01 欧元/);
  assert.match(scaleway.features.cold_tier.note, /巴黎、阿姆斯特丹.*华沙和米兰.*读取前需恢复/);
  assert.equal(scaleway.prices.find(p => p.plan === 'Glacier').price, '0.000082');
  assert.match(dict[scaleway.price_summary], /Glacier restores.*€0\.009\/GB/);
});
