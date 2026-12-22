import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('GoldWave keeps Windows license and editing limits distinct from other editions and tools', () => {
  const p = read('../../categories/audio-editors.json').products.find(({ id }) => id === 'goldwave');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.platforms, ['Windows']);
  assert.deepEqual(p.prices.map(({ price }) => price), [19, 59]);
  assert.match(en[p.price_summary], /no automatic renewal/);
  assert.match(en[p.free_tier_limits], /200 commands per session and 2,500 in total/);
  assert.equal(p.features.multitrack.value, 'partial');
  assert.match(en[p.features.multitrack.note], /not a multitrack timeline/);
  assert.equal(p.features.spectral.value, 'partial');
  assert.equal(p.features.batch.value, 'yes');
  assert.equal(p.features.midi.value, 'unknown');
});
