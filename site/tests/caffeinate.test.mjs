import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('macOS caffeinate distinguishes idle, display, timed and closed-lid behavior', () => {
  const c = read('../../categories/mac-keep-awake.json');
  const en = read('../src/i18n/mac-keep-awake-en.json');
  const found = c.products.filter(p => p.id === 'macos-caffeinate');
  assert.equal(found.length, 1);
  const [p] = found;
  assert.equal(p.license, 'APSL-2.0');
  assert.deepEqual(Object.values(p.features).map(f=>f.value), ['yes','yes','partial','yes','no']);
  assert.match(en[p.free_tier_limits], /idle computer sleep.*display to sleep.*AC power only.*screen-lock settings/);
  assert.match(en[p.features.timed_awake.note], /command's runtime rather than using the timeout/);
  for (const key of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) assert(en[key],key);
});
