import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('outdoor comparisons document GPX export and its limits for each product', () => {
  const c = read('../../categories/outdoor-navigation.json');
  const en = { ...read('../src/i18n/public-content-en.json'), ...read('../src/i18n/outdoor-navigation-en.json') };
  assert.equal(c.features.find(x => x.key === 'gpx_export').label, 'GPX 文件导出');
  const entries = new Map(c.products.map(p => [p.id, p.features.gpx_export]));
  for (const [id, entry] of entries) {
    assert.ok(entry?.note && en[entry.note], `Missing bilingual GPX export evidence for ${id}`);
  }
  assert.equal(entries.get('alltrails').value, 'partial');
  const alltrailsGpx = entries.get('alltrails').note;
  assert.match(alltrailsGpx, /免费 Base 可在网页导出自己记录的活动；在网页或手机导出自定义路线或官方核实路线需 Plus 或 Peak/);
  assert.match(en[alltrailsGpx], /Base can export your own recorded activities on the website only\./);
  assert.match(en[alltrailsGpx], /Exporting custom routes or verified trails requires Plus or Peak, on the web or in the mobile app\./);
  assert.match(en[alltrailsGpx], /10 files per rolling 24 hours and 50 per rolling 7 days/);
  assert.match(c.products.find(p => p.id === 'alltrails').features.walking_routes.note, /网页路线创建与编辑向所有会员开放；手机端创建与编辑需要 Peak/);
  assert.equal(entries.get('komoot').value, 'partial');
  assert.match(en[entries.get('komoot').note], /starting region is unlocked/);
  assert.match(en[entries.get('ride-with-gps').note], /Mobile GPX export still needs a connection/);
  assert.equal(entries.get('comaps').value, 'yes');
});

test('Waymarked Trails exports mapped routes without claiming offline maps or route planning', () => {
  const c = read('../../categories/outdoor-navigation.json');
  const en = read('../src/i18n/outdoor-navigation-en.json');
  const matches = c.products.filter(p => p.id === 'waymarked-trails');
  assert.equal(matches.length, 1);
  const [p] = matches;
  assert.deepEqual(p.platforms, ['Web']);
  assert.deepEqual(Object.values(p.features).map(f => f.value), ['no', 'no', 'no', 'no', 'yes']);
  assert.match(en[p.features.gpx_export.note], /existing mapped route, not a recorded field activity/);
  assert.match(en[p.price_summary], /GPL-3.0.*ODbL/);
  assert.match(en[p.free_tier_limits], /Bulk GPX downloading is not allowed/);
  for (const field of [p.summary, ...Object.values(p.features).map(f => f.note)]) assert(en[field], field);
});
