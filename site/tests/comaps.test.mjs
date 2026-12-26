import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';const c=JSON.parse(fs.readFileSync(new URL('../../categories/outdoor-navigation.json',import.meta.url)));const en={...JSON.parse(fs.readFileSync(new URL('../src/i18n/content-en.json',import.meta.url))),...JSON.parse(fs.readFileSync(new URL('../src/i18n/outdoor-navigation-en.json',import.meta.url)))};test('CoMaps distinguishes mirror, data licenses and voluntary support logs',()=>{const p=c.products.find(x=>x.id==='comaps');assert(p);assert.equal(p.open_source,true);assert.match(p.summary,/Codeberg/);assert.match(p.free_tier_limits,/GPS/);assert.equal(p.features.track_recording.value,'yes');for(const k of ['summary','free_tier_limits','price_summary','pricing_model','license'])assert(en[p[k]]);});

test('offline map backup, local export and uninstall are separate from route planning',()=>{
  const co=c.products.find(x=>x.id==='comaps');
  const organic=c.products.find(x=>x.id==='organic-maps');
  assert.equal(co.features.gpx_export.value,'yes');
  assert.equal(organic.features.gpx_export.value,'yes');
  assert.match(co.free_tier_limits,/GPX 导入不等于沿导入轨迹逐向导航/);
  assert.match(co.free_tier_limits,/iOS 支持通过 iCloud 同步收藏与轨迹/);
  assert.match(co.free_tier_limits,/Android 可定期将收藏导出至设备指定目录，不等于云备份或定期导出全部轨迹/);
  assert.match(co.free_tier_limits,/卸载会删除设备上的收藏与轨迹，建议先手动导出/);
  assert.match(en[co.free_tier_limits],/iCloud can sync bookmarks and tracks/);
  assert.match(en[co.free_tier_limits],/Android can periodically export bookmarks to a selected local directory, which is not cloud backup or a periodic export of all tracks/);
  assert.match(en[co.free_tier_limits],/Export before uninstalling, which removes local bookmarks and tracks from the device/);
  assert(co.sources.includes('https://apps.apple.com/jp/app/comaps/id6747180809'));
  assert(co.sources.includes('https://www.comaps.app/support/where-are-favorite-places-bookmarks-saved/'));
  assert(co.sources.includes('https://www.comaps.app/support/what-would-happen-with-my-favorite-places-bookmarks-and-tracks-after-uninstalling-the-app/'));
  assert.match(organic.free_tier_limits,/iCloud 备份和同步收藏与轨迹；也可独立手动导出/);
  assert.match(en[organic.free_tier_limits],/iCloud can back up and sync bookmarks and tracks; manual export is also available independently/);
  assert(organic.sources.includes('https://organicmaps.app/news/2024-06-06/organic-maps-now-with-icloud-backup-and-sync/'));
});
