import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const { products } = read('../../data.json').categories.find(c => c.id === 'screen-recorders');
const items = Object.fromEntries(products.map(p => [p.id, p]));
const en = read('../src/i18n/public-content-en.json');

test('screen-recorder structured prices capture billing, not annual equivalents', () => {
  const pairs = id => items[id].prices.map(p => [p.price, p.period]);
  assert.deepEqual(pairs('focusee'), [['49.99', 'year'], ['19.99', 'month'], ['79.99', 'year'], ['24.99', 'month'], ['199.99', 'once']]);
  assert.deepEqual(pairs('screen-studio'), [['108', 'year'], ['29', 'month']]);
  assert.deepEqual(pairs('screenity'), [['免费', null], ['120', 'year']]);
});

test('recorders retain device, credit and link limits in both languages', () => {
  assert.match(items.focusee.free_tier_limits, /1 个带水印/);
  assert.match(items.focusee.prices.at(-1).note, /仅买断 2\.x.*1,000 AI 积分有效期一年/);
  assert.match(en[items.focusee.prices.at(-1).note], /2\.x only.*credits expire after one year/);
  assert.match(en[items['screen-studio'].prices[0].note], /no longer sold/);
  assert.match(items.screenity.features.cloud_share.note, /立即失效.*90 天.*私密/);
  assert.match(en[items.screenity.features.cloud_share.note], /immediately.*90 days.*private/);
});
