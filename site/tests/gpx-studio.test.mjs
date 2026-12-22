import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('gpx.studio web distinguishes local file processing and online routing', () => {
  const product = read('../../categories/outdoor-navigation.json').products.find(({ id }) => id === 'gpx-studio');
  assert.equal(product.license, 'MIT');
  assert.deepEqual(product.platforms, ['Web']);
  assert.equal(product.features.offline_maps.value, 'no');
  assert.equal(product.features.walking_routes.value, 'yes');
  assert.equal(product.features.cycling_routes.value, 'yes');
  assert.equal(product.features.track_recording.value, 'no');
  const en = read('../src/i18n/public-content-en.json');
  assert.match(en[product.free_tier_limits], /Online routing sends anchor coordinates/);
  assert.match(en[product.features.cycling_routes.note], /road bike, gravel bike and mountain bike/);
});
