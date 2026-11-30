import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('Mole distinguishes CLI, free viewing, paid actions, and Windows registry leftovers', () => {
  const mole = read('../../data.json').categories.flatMap(c => c.products).find(p => p.id === 'mole');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(mole.prices.map(p => p.price), ['免费', '19', '19']);
  assert.match(en[mole.price_summary], /Licenses are not interchangeable/);
  assert.match(en[mole.free_tier_limits], /free scans and access to Analyze.*Status.*two actual runs.*does not imply unlimited deletion/);
  assert.equal(mole.features.registry.value, 'partial');
  assert.match(en[mole.features.registry.note], /leftover registry keys.*backs them up first.*not a general-purpose registry cleaner/);
  assert.match(en[mole.features.uninstall_leftovers.note], /own uninstaller.*personal data unselected by default/);
  assert(mole.sources.includes('https://mole.fit/pricing.md'));
  assert(mole.sources.includes('https://mole.fit/windows'));
});
