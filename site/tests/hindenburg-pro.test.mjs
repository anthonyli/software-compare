import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('Hindenburg separates personal plans, platform plugins and multiple publish targets', () => {
  const p = read('../../categories/audio-editors.json').products.find(({ id }) => id === 'hindenburg-pro');
  const en = read('../src/i18n/public-content-en.json');
  assert.match(en[p.price_summary], /20 transcription hours.*50.*Standard includes none.*first month only/);
  assert.match(en[p.free_tier_limits], /30-day trial.*does not require a card/);
  assert.match(en[p.features.plugins.note], /VST3 on Windows and AU on macOS/);
  assert.equal(p.features.batch.value, 'partial');
  assert.equal(p.features.spectral.value, 'unknown');
  assert.equal(p.features.midi.value, 'unknown');
});
