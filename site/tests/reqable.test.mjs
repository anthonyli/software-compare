import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('Reqable does not conflate a public issue tracker or mobile inspection with desktop debugging', () => {
  const product = read('../../categories/http-debugging.json').products.find(({ id }) => id === 'reqable');
  assert.equal(product.open_source, false);
  assert.equal(product.github_url, null);
  assert.deepEqual(product.platforms, ['Windows','macOS','Linux','Android','iOS']);
  assert.deepEqual(product.prices, []);
  assert.equal(product.features.https_inspect.value, 'yes');
  assert.equal(product.features.manual_edit.value, 'partial');
  assert.equal(product.features.response_mock.value, 'partial');
  const en = read('../src/i18n/public-content-en.json');
  assert.match(en[product.features.manual_edit.note], /standalone mobile app does not offer breakpoints/);
  assert.match(en[product.free_tier_limits], /cloud sync requires an account/);
});
