import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('VeloViewer distinguishes free sync, annual plans, Strava subscriptions and sharing', () => {
  const c = read('../../categories/cycling-tools.json');
  const en = read('../src/i18n/cycling-tools-en.json');
  const found = c.products.filter(p => p.id === 'veloviewer');
  assert.equal(found.length, 1);
  const [p] = found;
  assert.deepEqual(p.prices.slice(1).map(({price,currency,period}) => [price,currency,period]), [['10','GBP','year'],['20','GBP','year']]);
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['yes','yes','partial','unknown','yes']);
  assert.match(en[p.price_summary], /25 activities.*250 segments once.*10 routes/);
  assert.match(en[p.free_tier_limits], /not a monthly allowance.*require a Strava subscription/);
  assert.match(en[p.free_tier_limits], /after seven days.*do not expire automatically/);
  for (const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f => f.note)]) assert(en[s],s);
});
