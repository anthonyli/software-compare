import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
test('OpenPanel separates production self-hosting, billing, playback and permissions', () => {
  const cat = read('../../categories/web-analytics.json');
  const p = cat.products.find(x => x.id === 'openpanel-analytics');
  assert.equal(p.license, 'AGPL-3.0');
  assert.deepEqual(p.prices.slice(1).map(x=>[x.price,x.period]), [[2.5,'month'],[25,'year'],[20,'month'],[200,'year']]);
  assert.match(p.free_tier_limits,/30 天.*无需信用卡.*下个周期.*无超额费用.*2\.x.*3\.x/);
  assert.match(p.features.custom_events.note,/单项目只读.*组织级 root.*未核实 2\.x/);
  assert.equal(p.features.self_host.value,'yes');
  assert.equal(p.features.heatmaps.value,'no');
  assert.equal(p.features.web_vitals.value,'unknown');
  assert.equal(p.features.session_replay.value,'yes');
  assert.match(p.features.session_replay.note,/主动启用.*默认遮罩.*30 天.*版本需按部署核实/);
  const en = {...read('../src/i18n/content-en.json'),...read('../src/i18n/public-content-en.json')};
  for (const s of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.plan),...Object.values(p.features).map(f=>f.note)]) assert(en[s],s);
});
