import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const file = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');
test('GPSLogger is a local track recorder, not a route planner', () => {
  const c = JSON.parse(file('../../categories/outdoor-navigation.json'));
  const p = c.products.find(x => x.id === 'gpslogger');
  const en = JSON.parse(file('../src/i18n/outdoor-navigation-en.json'));
  assert.equal(p.license, 'GPL-2.0-only');
  for (const key of ['offline_maps', 'walking_routes', 'cycling_routes']) assert.equal(p.features[key].value, 'no');
  for (const key of ['track_recording', 'gpx_export']) assert.equal(p.features[key].value, 'yes');
  assert.match(en[p.free_tier_limits], /selected service/);
  for (const s of [p.summary, p.price_summary, p.free_tier_limits, p.latest_release_date_note, ...Object.values(p.features).map(f => f.note).filter(Boolean)]) assert.equal(typeof en[s], 'string', s);
  assert.match(file('../src/i18n/index.ts'), /PUBLIC_CONTENT[^\n]+\.\.\.outdoorNavigationEn/);
});
