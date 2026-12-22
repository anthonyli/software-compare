import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const category = slug => JSON.parse(fs.readFileSync(new URL(`../../categories/${slug}.json`,import.meta.url),'utf8'));
test('sport expansion has six sourced, fully compared products and English text',()=>{
 const expected={'fitness-training':['feeel','liftosaur'],'cycling-tools':['fittrackee','zwift'],'outdoor-navigation':['qmapshack','alltrails']};
 const en={...JSON.parse(fs.readFileSync(new URL('../src/i18n/content-en.json',import.meta.url),'utf8')),...JSON.parse(fs.readFileSync(new URL('../src/i18n/public-content-en.json',import.meta.url),'utf8'))};
 for(const [slug,ids] of Object.entries(expected)) for(const id of ids){
  const c=category(slug), matches=c.products.filter(p=>p.id===id); assert.equal(matches.length,1,id);
  const p=matches[0]; assert(p.sources.length>=2); assert(p.free_tier_limits); assert(p.license);
  assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());
  for(const text of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) if(/[\u4e00-\u9fff]/.test(text)) assert(en[text],`${id}: ${text}`);
 }
});
test('offline maps, local software and training planners are not conflated',()=>{
 const outdoor=category('outdoor-navigation').products;
 assert.equal(outdoor.find(p=>p.id==='alltrails').features.offline_maps.value,'paid');
 assert.equal(outdoor.find(p=>p.id==='qmapshack').features.track_recording.value,'unknown');
 const cycling=category('cycling-tools').products;
 assert.equal(cycling.find(p=>p.id==='fittrackee').features.training_calendar.value,'partial');
 assert.equal(cycling.find(p=>p.id==='zwift').features.indoor_trainer.value,'yes');
 assert.deepEqual(category('fitness-training').products.find(p=>p.id==='feeel').platforms,['Android','Linux']);
});

test('adding new products does not refresh older product collection dates',()=>{
 for(const slug of ['fitness-training','cycling-tools','outdoor-navigation']) {
  const c=category(slug);
  for(const p of c.products.slice(0,2)) assert.equal(p.collected_at,p.id==='goldencheetah'?'2026-11-15':'2026-11-13');
  const baseline = new Set(['feeel','liftosaur','strong','fitbod','jefit','boostcamp','fittrackee','zwift','trainerroad','strava','trainingpeaks','mywhoosh','qmapshack','alltrails','komoot','mapy-com','gaia-gps','wikiloc']);
  for(const p of c.products.slice(2)) {
   if (p.id === 'strava') assert.equal(p.collected_at,'2026-11-15'); // documented authorization/privacy refresh
   else if (baseline.has(p.id)) assert.equal(p.collected_at,'2026-11-14');
   else {assert.match(p.collected_at,/^\d{4}-\d{2}-\d{2}$/);assert(p.collected_at>='2026-11-14');assert.equal(new Date(p.collected_at).toISOString().slice(0,10),p.collected_at);}
  }
 }
 assert.equal(category('outdoor-navigation').products.find(p=>p.id==='alltrails').features.cycling_routes.value,'partial');
});

test('outdoor navigation distinguishes OsmAnd versions and Organic Maps track actions', () => {
 const rows = category('outdoor-navigation').products;
 const osm = rows.find(p => p.id === 'osmand');
 const organic = rows.find(p => p.id === 'organic-maps');
 const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/outdoor-navigation-en.json', import.meta.url)));
 assert.match(osm.free_tier_limits, /Android 5\.5（Google Play）.*一个地区.*常规更新.*5／7 次.*5\.4\.8/);
 assert.match(en[osm.free_tier_limits], /one free region.*five and seven free downloads.*5\.4\.8/);
 for (const key of ['walking_routes', 'cycling_routes']) {
  const note = organic.features[key].note;
  assert.match(note, /Android 和 iOS.*录制的轨迹导航.*本次官方仅列 iOS/);
  assert.match(en[note], /recorded tracks on Android and iOS.*for iOS only/);
 }
 assert.match(organic.free_tier_limits, /离线使用需先下载地图/);
});

test('Offline GPX records and exports tracks without calculating routes', () => {
 const rows = category('outdoor-navigation').products.filter(p => p.id === 'offline-gpx');
 assert.equal(rows.length, 1);
 const [p] = rows;
 assert.equal(p.license, 'GPL-3.0-or-later');
 assert.match(p.free_tier_limits, /未声明互联网权限.*系统定位/);
 assert.equal(p.features.offline_maps.value, 'yes');
 assert.match(p.features.offline_maps.note, /导入 Mapsforge/);
 assert.equal(p.features.walking_routes.value, 'no');
 assert.equal(p.features.cycling_routes.value, 'no');
 assert.equal(p.features.track_recording.value, 'yes');
 assert.equal(p.features.gpx_export.value, 'yes');
 const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/outdoor-navigation-en.json', import.meta.url)));
 for (const line of [p.summary, p.price_summary, p.free_tier_limits, p.latest_release_date_note, ...Object.values(p.features).map(f => f.note)]) {
  assert(en[line], line);
 }
});
