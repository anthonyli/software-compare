import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const category = JSON.parse(read('../../categories/mac-utilities.json'));
const en = JSON.parse(read('../src/i18n/mac-utilities-en.json'));
test('menu monitors preserve store and direct distribution boundaries', () => {
 const pro = category.products.find(p => p.id === 'istat-menus');
 const free = category.products.find(p => p.id === 'menumeters');
 assert.deepEqual(pro.prices.map(p => [p.currency,p.price]), [['CNY','88'],['USD','11.99'],['CNY','38']]);
 assert.match(pro.free_tier_limits, /macOS 13\.5\+.*14 天.*macOS 14\+/);
 assert.equal(free.license, 'GPL-2.0');
 assert.equal(free.prices.length, 0);
 for (const p of [pro,free]) {
   assert.equal(p.features.system_monitor.value,'yes');
   assert.equal(p.features.menu_hide.value,'na');
   for (const phrase of [p.summary,p.price_summary,p.free_tier_limits,p.features.system_monitor.note]) assert.ok(en[phrase],phrase);
 }
});
