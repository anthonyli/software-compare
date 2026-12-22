import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('GpsPrune is a local GPX editor, not a route engine or recorder', () => {
  const product = read('../../categories/outdoor-navigation.json').products.find(({ id }) => id === 'gpsprune');
  assert.equal(product.license, 'GPL-2.0-only');
  assert.equal(product.open_source, true);
  assert.deepEqual(product.platforms, ['Windows', 'macOS', 'Linux']);
  assert.equal(product.features.offline_maps.value, 'partial');
  assert.equal(product.features.walking_routes.value, 'partial');
  assert.equal(product.features.cycling_routes.value, 'partial');
  assert.equal(product.features.track_recording.value, 'no');
  const en = read('../src/i18n/public-content-en.json');
  assert.match(en[product.free_tier_limits], /Java 21.*Java 8/);
  assert.match(en[product.features.offline_maps.note], /already in the disk cache/);
  assert.match(en[product.features.walking_routes.note], /straight line/);
});
