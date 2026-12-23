import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('Reqable does not conflate a public issue tracker or mobile inspection with desktop debugging', () => {
  const product = read('../../categories/http-debugging.json').products.find(({ id }) => id === 'reqable');
  assert.equal(product.open_source, false);
  assert.equal(product.github_url, null);
  assert.deepEqual(product.platforms, ['Windows','macOS','Linux','Android','iOS']);
  assert.deepEqual(product.prices.map(p => p.price), ['免费','9.90','49.90','149']);
  assert.equal(product.verified_at, '2026-12-23');
  assert.match(product.price_summary, /原价 USD 199/);
  assert.match(product.free_tier_limits, /免费 1 条、Premium 5 条/);
  assert.match(product.free_tier_limits, /Basic 只读/);
  assert.match(product.free_tier_limits, /中国大陆应用商店或软件平台/);
  assert.equal(product.features.https_inspect.value, 'yes');
  assert.equal(product.features.manual_edit.value, 'partial');
  assert.equal(product.features.response_mock.value, 'partial');
  const en = read('../src/i18n/reqable-pricing-en.json');
  assert.match(en[product.features.manual_edit.note], /standalone mobile app does not offer breakpoints/);
  assert.match(en[product.free_tier_limits], /cloud sync requires signing in and opting in/);
});
