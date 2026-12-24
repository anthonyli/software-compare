import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const cat=read('../../categories/outdoor-navigation.json');
const en=read('../src/i18n/outdoor-navigation-en.json');
const byId=Object.fromEntries(cat.products.map(p=>[p.id,p]));
const keys=cat.features.map(f=>f.key);
test('Japan hiking apps separate Japanese list prices, free map allowances and GPX access',()=>{
 const {yamap,yamareco,geographica}=byId;
 for(const p of [yamap,yamareco,geographica]){
  assert.deepEqual(Object.keys(p.features),keys);
  assert.equal(p.verified_at,'2026-12-23');
  assert.ok(p.platforms.includes('iOS')&&p.platforms.includes('Android'));
  assert.equal(p.features.offline_maps.value,'yes');
  assert.equal(p.features.track_recording.value,'yes');
  assert.equal(p.features.cycling_routes.value,'unknown');
  for(const v of [p.license,p.summary,p.price_summary,p.free_tier_limits,...p.prices.flatMap(r=>[r.plan,r.note]),...Object.values(p.features).map(f=>f.note)]){
   assert.ok(en[v],v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/);
  }
 }
 assert.deepEqual(yamap.prices.map(p=>[p.price,p.currency,p.period]),[['780','JPY','month'],['5700','JPY','year'],['480','JPY','30 天']]);
 assert.match(yamap.free_tier_limits,/前 6 个月.*2 张.*第 7 个月起各 1 张.*同时保存最多 50 张.*租赁不占免费保存名额.*不含偏航提醒/);
 assert.match(en[yamap.free_tier_limits],/first six months.*two hiking maps per calendar month.*from month seven.*50 maps.*does not consume the free storage slot/);
 assert.equal(yamap.features.gpx_export.value,'partial');
 assert.match(yamap.features.gpx_export.note,/自己的活动轨迹.*电脑网页免费导出.*计划.*需 Premium/);
 assert.ok(yamap.sources.includes('https://help.yamap.com/hc/ja/articles/900000916666'));
 assert.deepEqual(yamareco.prices.map(p=>[p.price,p.period]),[['780','month'],['4900','year']]);
 assert.match(yamareco.free_tier_limits,/访客.*1 个地图、登录后 2 个.*每月下载总数不限/);
 assert.match(yamareco.free_tier_limits,/Android.*未独立确认/);
 assert.equal(yamareco.features.gpx_export.value,'unknown');
 assert.deepEqual(geographica.prices.map(p=>[p.price,p.period]),[['2500','once']]);
 assert.match(geographica.free_tier_limits,/Android.*10 次.*一次视频广告.*1 次.*iOS 当前免费次数未核实/);
 assert.equal(geographica.features.walking_routes.value,'partial');
 assert.equal(geographica.features.gpx_export.value,'yes');
 assert.match(geographica.features.gpx_export.note,/GPX 或 KML.*免费档完整导出范围未核实/);
});

test('Japan hiking watch platforms distinguish offline display from independent navigation',()=>{
 const {yamap,yamareco,geographica}=byId;
 assert.deepEqual(yamap.platforms,['iOS','Android','Web','Apple Watch']);
 assert.deepEqual(yamareco.platforms,['iOS','Android','Apple Watch','Wear OS']);
 assert.deepEqual(geographica.platforms,['iOS','Android','Apple Watch']);
 for(const [p,minimum] of [[yamap,'iOS 17+、watchOS 10+'],[yamareco,'iOS 18+、watchOS 10+'],[geographica,'iOS 16+、watchOS 26+']]){
  const note=p.features.offline_maps.note;
  assert(note.includes(minimum));assert.ok(en[note]);
  assert.match(en[note],/Japanese App Store requires iOS/);
 }
 assert.match(yamap.features.offline_maps.note,/必须配合 iPhone.*只显示基础地图.*不能开始、暂停或结束活动/);
 assert.match(en[yamap.features.offline_maps.note],/requires a paired iPhone.*only the basic map.*cannot start, pause or end/);
 assert.match(yamareco.features.offline_maps.note,/提前下载地图.*腕上提醒.*Wear OS.*完全脱离手机的操作范围未核实/);
 assert.match(en[yamareco.features.offline_maps.note],/download maps in advance.*Wear OS.*phone-independent workflow is unconfirmed/);
 assert.match(geographica.features.offline_maps.note,/300 MB.*自动清理.*手机断电.*不等于完整独立导航.*iPhone 启动/);
 assert.match(en[geographica.features.offline_maps.note],/300 MB.*automatic eviction.*phone loses power.*not full independent navigation/);
 assert.match(geographica.free_tier_limits,/显示缓存容量固定为 100 MB，与手表的 300 MB 缓存不同/);
 assert.match(en[geographica.free_tier_limits],/display cache is fixed at 100 MB, distinct from the 300 MB watch cache/);
});
