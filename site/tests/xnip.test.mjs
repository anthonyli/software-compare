import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const cat = read('../../categories/screenshot-tools.json');
const en = read('../src/i18n/screenshot-tools-en.json');

test('Xnip separates manual capture, local processing claims and paid App Store items', () => {
  const matches = cat.products.filter(p => p.id === 'xnip');
  assert.equal(matches.length, 1);
  const [p] = matches;
  assert.match(p.free_tier_limits, /macOS 13\.5.*未独立验证网络行为/);
  assert.deepEqual(p.prices.map(({price, currency, period}) => [price, currency, period]), [['4.99', 'USD', 'year']]);
  assert.match(en[p.price_summary], /US\$9\.99 and US\$7\.99.*eligibility.*unverified/);
  assert.match(en[p.features.scrolling_capture.note], /Scroll manually/);
  assert.equal(p.features.cloud_share.value, 'no');
  assert.equal(p.features.history.value, 'unknown');
  assert.equal(p.features.delay_timer.value, 'unknown');
  for (const s of [p.summary, p.price_summary, p.free_tier_limits, ...p.prices.map(x => x.note), ...Object.values(p.features).map(x => x.note).filter(Boolean)]) assert(en[s], s);
});
