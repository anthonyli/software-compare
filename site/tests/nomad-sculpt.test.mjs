import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('Nomad Sculpt separates store licenses, trial save limits, and still rendering', () => {
  const p = read('../../categories/animation-3d.json').products.find(({ id }) => id === 'nomad-sculpt');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.prices.map(({ price, period }) => [price, period]), [['35', 'one-time'], ['19.99', 'one-time']]);
  assert.match(en[p.price_summary], /approximate.*two computers.*licenses do not transfer/);
  assert.match(en[p.free_tier_limits], /Android.*project saving is disabled/);
  const licenseNotes = read('../src/i18n/catalog-license-notes-en.json');
  assert.match(licenseNotes[p.prices[0].note], /offline for 15 days/);
  assert.match(licenseNotes[p.summary], /browser mode, which is not officially supported/);
  assert.ok(!p.platforms.includes('Web'));
  assert.doesNotMatch(p.prices[1].note, /15 天/);
  assert.ok(p.sources.includes('https://nomadsculpt.com/#faq'));
  assert.equal(p.features.rigging_3d.value, 'no');
  assert.equal(p.features.animation_3d.value, 'no');
  assert.match(en[p.features.animation_3d.note], /GIF turntables.*not keyframe/);
  assert.match(en[p.features.rendering_3d.note], /still images.*PNG/);
});
