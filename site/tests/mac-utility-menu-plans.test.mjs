import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const cat = read('../../categories/mac-utilities.json');
const en = read('../src/i18n/mac-utilities-en.json');
test('menu bar tools retain release and regional purchase boundaries', () => {
 const bartender = cat.products.find(p => p.id === 'bartender-7');
 const barbee = cat.products.find(p => p.id === 'barbee');
 assert.equal(bartender.latest_release, '7.3.0');
 assert.match(bartender.free_tier_limits, /26 Tahoe/);
 assert.equal(bartender.prices.length, 0);
 assert.equal(bartender.features.menu_search.value, 'yes');
 assert.equal(barbee.features.menu_search.value, 'unknown');
 assert.deepEqual(barbee.prices.map(p => [p.currency,p.price]), [['CNY','38'],['CNY','88'],['USD','4.99'],['USD','12.99']]);
 for (const p of [bartender,barbee]) {
  assert.deepEqual(Object.keys(p.features),cat.features.map(f=>f.key));
  assert.equal(p.features.system_monitor.value,'na');
  for (const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).flatMap(f=>f.note?[f.note]:[])]) assert.ok(en[s],s);
 }
});
