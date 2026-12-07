import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const category = JSON.parse(read('../../categories/mac-display-controls.json'));
const english = JSON.parse(read('../src/i18n/mac-display-controls-en.json'));
const byId = Object.fromEntries(category.products.map((p) => [p.id, p]));

test('display controls distinguish DDC, dimming, sync and ambient adaptation', () => {
  assert.deepEqual(category.products.map((p) => p.id), ['monitorcontrol', 'betterdisplay', 'lunar']);
  for (const { features, sources } of category.products) {
    assert.deepEqual(Object.keys(features), category.features.map((f) => f.key));
    assert.equal(features.hardware_ddc.value, 'yes');
    assert.equal(features.software_dimming.value, 'yes');
    assert.ok(sources.length >= 3);
  }
  assert.equal(byId.monitorcontrol.features.adaptive_brightness.value, 'partial');
  assert.equal(byId.lunar.features.adaptive_brightness.value, 'yes');
  assert.equal(byId.lunar.features.virtual_screens.value, 'unknown');
});

test('official-app free tiers stay separate from Pro licensing', () => {
  assert.equal(byId.monitorcontrol.license, 'MIT');
  assert.equal(byId.monitorcontrol.prices.length, 0);
  assert.equal(byId.betterdisplay.open_source, false);
  assert.match(byId.betterdisplay.free_tier_limits, /商业使用需要 Pro/);
  assert.equal(byId.betterdisplay.prices[0].price, '21.99');
  assert.equal(byId.lunar.license, 'MIT');
  assert.match(byId.lunar.free_tier_limits, /稳定版 6.*100/);
  assert.equal(byId.lunar.prices[0].price, '23');
  assert.match(byId.lunar.price_summary, /5 台/);
});

test('English copy covers all new display data', () => {
  const copy = [
    category.notes,
    ...category.products.flatMap((p) => [
      p.summary, p.price_summary, p.free_tier_limits,
      ...p.prices.flatMap(({note, period}) => [note, period]),
      ...Object.values(p.features).flatMap(({note}) => note ? [note] : []),
    ]),
  ];
  for (const phrase of copy) assert.match(english[phrase] || '', /[a-z]/i, phrase);
});
