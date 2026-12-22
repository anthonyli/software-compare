import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const category = JSON.parse(read('../../categories/mac-window-layouts.json'));
const english = JSON.parse(read('../src/i18n/mac-window-layouts-en.json'));
test('manual tiling, automatic reflow and the radial picker are distinct', () => {
  const [rectangle, amethyst, loop, aerospace, magnet] = category.products;
  assert.deepEqual(category.products.map((p) => p.id), ['rectangle', 'amethyst', 'loop', 'aerospace', 'magnet', 'moom', 'yabai']);
  assert.equal(rectangle.features.dynamic_tiling.value, 'no');
  assert.equal(amethyst.features.dynamic_tiling.value, 'yes');
  assert.equal(loop.features.radial_picker.value, 'yes');
  assert.equal(loop.features.dynamic_tiling.value, 'unknown');
  assert.equal(aerospace.features.dynamic_tiling.value, 'yes');
  assert.match(aerospace.latest_release, /Beta$/);
  assert.equal(magnet.features.dynamic_tiling.value, 'unknown');
  assert.equal(magnet.open_source, false);
  assert.deepEqual(magnet.prices.map(p => [p.currency, p.price]), [['CNY', '49'], ['USD', '4.99']]);
  for (const p of category.products) {
    assert.deepEqual(Object.keys(p.features), category.features.map((f) => f.key));
    assert.ok(p.sources.length >= 2);
    for (const copy of [p.summary, p.price_summary, p.free_tier_limits, ...Object.values(p.features).flatMap((f) => f.note ? [f.note] : [])]) assert.match(english[copy] ?? '', /[a-z]/i, copy);
  }
  assert.match(english[category.notes] ?? '', /[a-z]/i);
});
test('category cover uses scoped IDs for dots, wash and shadow', () => {
  const svg = read('../public/categories/mac-window-layouts.svg');
  assert.match(svg, /viewBox="0 0 480 260"/);
  for (const layer of ['dots', 'wash', 'soft']) {
    const id = layer + '-mac-window-layouts';
    assert.ok(svg.includes('id="' + id + '"'));
    assert.ok(svg.includes('url(#' + id + ')'));
  }
});

test('Moom saved multi-display layouts are not verified per-window automatic tiling', () => {
  const moom = category.products.find(p => p.id === 'moom');
  assert.equal(moom.latest_release, '4.6.1');
  assert.equal(moom.open_source, false);
  assert.deepEqual(moom.prices.map(p => [p.currency, p.price, p.period]), [['USD', '15', '一次性']]);
  assert.match(moom.free_tier_limits, /200 次/);
  assert.equal(moom.features.multi_display.value, 'yes');
  assert.equal(moom.features.dynamic_tiling.value, 'unknown');
  assert.equal(moom.features.radial_picker.value, 'unknown');
});
