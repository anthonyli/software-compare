import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = file => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
const category = JSON.parse(read('../../categories/object-storage.json'));
const dict = JSON.parse(read('../src/i18n/object-storage-en.json'));
const [r2, b2, spaces] = category.products;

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
  assert.deepEqual(category.products.map(p => p.id), ['cloudflare-r2', 'backblaze-b2', 'digitalocean-spaces']);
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
