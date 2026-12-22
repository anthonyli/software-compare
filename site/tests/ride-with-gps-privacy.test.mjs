import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('Ride with GPS distinguishes the ordinary privacy trim from an activity share link', () => {
  const cat = read('../../categories/outdoor-navigation.json');
  const translations = read('../src/i18n/outdoor-navigation-en.json');
  const p = cat.products.find(x => x.id === 'ride-with-gps');
  assert(p);
  const zh = p.free_tier_limits;
  const en = translations[zh];
  assert.match(zh, /不隐藏途中经过的地点，也不保护规划路线/);
  assert.match(zh, /任何持链接的人看到完整轨迹，转发后也一样/);
  assert.match(zh, /重新开启后旧链接会恢复/);
  assert.match(en, /not places passed midway or planned routes/);
  assert.match(en, /full track to anyone holding it, even after forwarding/);
  assert.match(en, /restores the old link/);
  assert.match(en, /lists unlimited privacy zones under Premium.*all users can set unlimited zones for free/);
  assert.match(en, /Export requires a connection even for routes downloaded for offline use/);
});
