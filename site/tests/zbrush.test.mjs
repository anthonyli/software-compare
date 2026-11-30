import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('ZBrush separates the iPad free tier, desktop trial, and limited animation tooling', () => {
  const p = read('../../categories/animation-3d.json').products.find(({ id }) => id === 'zbrush');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.platforms, ['Windows', 'macOS', 'iPadOS']);
  assert.equal(p.open_source, false);
  assert.match(en[p.free_tier_limits], /does not export common mesh formats.*14 days/);
  assert.equal(p.features.rigging_3d.value, 'partial');
  assert.equal(p.features.animation_3d.value, 'partial');
  assert.match(en[p.features.animation_3d.note], /keyframe cameras.*animation software/);
  assert.match(en[p.features.rendering_3d.note], /iPad app offers basic BPR/);
});
