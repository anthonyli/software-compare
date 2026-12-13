import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('yabai compares core tiling separately from advanced permissions and shortcuts', () => {
  const c = read('../../categories/mac-window-layouts.json');
  const en = read('../src/i18n/mac-window-layouts-en.json');
  const matches = c.products.filter(p => p.id === 'yabai');
  assert.equal(matches.length, 1);
  const [p] = matches;
  assert.equal(p.license, 'MIT');
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['partial','partial','yes','yes','yes','unknown']);
  assert.match(en[p.free_tier_limits], /Accessibility permission.*\(SIP\) enabled.*Screen Recording permission/);
  assert.match(en[p.features.keyboard_layout.note], /separate tool/);
  for (const key of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) assert(en[key],key);
});
