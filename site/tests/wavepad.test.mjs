import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('WavePad distinguishes noncommercial use, Paste Mix and true spectral editing', () => {
  const p = read('../../categories/audio-editors.json').products.find(({ id }) => id === 'wavepad');
  const en = read('../src/i18n/public-content-en.json');
  assert.match(en[p.free_tier_limits], /noncommercial use/);
  assert.equal(p.features.multitrack.value, 'partial');
  assert.match(en[p.features.multitrack.note], /separate MixPad product/);
  assert.equal(p.features.spectral.value, 'yes');
  assert.match(en[p.features.spectral.note], /cut, delete, or apply effects.*not just FFT analysis/);
});
