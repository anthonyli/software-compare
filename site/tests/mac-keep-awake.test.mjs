import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const cat = JSON.parse(read('../../categories/mac-keep-awake.json'));
const en = JSON.parse(read('../src/i18n/mac-keep-awake-en.json'));
test('sleep and lid constraints keep distinct meanings', () => {
 const [keeping, amp, lungo] = cat.products;
 assert.equal(keeping.features.closed_lid.value, 'no');
 assert.equal(amp.features.closed_lid.value, 'partial');
 assert.match(amp.features.closed_lid.note, /Power Protect/);
 assert.equal(lungo.features.closed_lid.value, 'partial');
 assert.match(lungo.features.closed_lid.note, /电源和外接显示器/);
 assert.equal(lungo.features.display_sleep.value, 'yes');
 assert.equal(lungo.features.app_trigger.value, 'partial');
 assert.equal(lungo.prices[0].price, '4');
});
test('catalog facts have English copy and cover IDs are scoped', () => {
 for (const p of cat.products) {
  assert.deepEqual(Object.keys(p.features), cat.features.map(f => f.key));
  for (const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).flatMap(f => f.note ? [f.note] : [])]) assert.ok(en[s], s);
 }
 const svg = read('../public/categories/mac-keep-awake.svg');
 for (const name of ['wash','dots','soft']) assert.ok(svg.includes('id="' + name + '-mac-keep-awake"'));
});
