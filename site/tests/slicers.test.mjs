import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const raw = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const read = path => JSON.parse(raw(path));
test('3D slicers compare local export, printer compatibility and optional networking separately', () => {
  const cat = read('../../categories/3d-print-slicers.json');
  const products = Object.fromEntries(cat.products.map(x=>[x.id,x]));
  assert.deepEqual(Object.keys(products),['orcaslicer','prusaslicer','ultimaker-cura','bambu-studio','superslicer','creality-print','ideamaker','flashprint-5','simplify3d','lychee-slicer']);
  assert.equal(products['ultimaker-cura'].license,'LGPL-3.0');
  assert.match(products['ultimaker-cura'].features.support_control.note,/支撑阻挡块.*不同于.*画笔/);
  assert.match(products['bambu-studio'].price_summary,/网络插件.*非自由库/);
  assert.match(products['bambu-studio'].features.local_export.note,/不装网络插件.*SD 卡/);
  assert.equal(products['bambu-studio'].features.lan_transfer.value,'partial');
  assert.equal(products.superslicer.features.support_control.value, 'unknown');
  assert.match(products.superslicer.features.multi_material.note, /多挤出机/);
  assert.match(products.superslicer.features.lan_transfer.note, /Moonraker/);
  assert.equal(products['creality-print'].features.third_party_profiles.value, 'unknown');
  assert.equal(products['creality-print'].features.lan_transfer.value, 'partial');
  assert.match(products['creality-print'].free_tier_limits, /本地导出不要求使用 Creality Cloud/);
  const en = {...read('../src/i18n/content-en.json'),...read('../src/i18n/public-content-en.json'),...read('../src/i18n/3d-print-slicers-en.json')};
  assert.ok(en[cat.notes]);
  for (const p of cat.products) {
    assert.equal(p.features.local_export.value,'yes');
    assert.deepEqual(Object.keys(p.features),cat.features.map(f=>f.key));
    assert.ok(p.sources.length>=3);
    for (const s of [p.summary,p.price_summary,p.free_tier_limits,p.prices[0].plan,...Object.values(p.features).map(f=>f.note)]) assert(en[s],s);
  }
  assert.match(raw('../src/config.ts'),/id: "creative"[^\n]+"3d-print-slicers"/);
  assert.equal(read('../../docs/design/category-cover-spec.json').categories['3d-print-slicers'].background,'#E9F2FC');
});

test('ideaMaker separates local export, same-network upload and cloud', () => {
  const p = read('../../categories/3d-print-slicers.json').products.find(p => p.id === 'ideamaker');
  assert.equal(p.open_source, false);
  assert.equal(p.prices[0].price, 0);
  assert.equal(p.features.lan_transfer.value, 'yes');
  assert.match(p.features.local_export.note, /本机.*U 盘.*不必先上传云端/);
  assert.match(p.features.lan_transfer.note, /同一网络.*兼容 Raise3D.*OctoPrint.*RaiseCloud.*单独/);
  assert.match(p.features.third_party_profiles.note, /不代表任意打印机/);
});

test('FlashPrint 5 distinguishes local output, verified Flashforge LAN models and unverified third-party printers', () => {
  const p = read('../../categories/3d-print-slicers.json').products.find(p => p.id === 'flashprint-5');
  assert.equal(p.open_source, false);
  assert.equal(p.prices[0].price, 0);
  assert.equal(p.latest_release, '5.8.7');
  assert.equal(p.latest_release_date, null);
  assert.equal(p.features.local_export.value, 'yes');
  assert.equal(p.features.third_party_profiles.value, 'unknown');
  assert.equal(p.features.lan_transfer.value, 'yes');
  assert.match(p.features.lan_transfer.note, /同一网络.*兼容闪铸.*Adventurer 4\/4 Lite/);
});

test('Simplify3D 6 documents annual subscription and scoped LAN separately from license checks', () => {
  const p = read('../../categories/3d-print-slicers.json').products.find(p => p.id === 'simplify3d');
  assert.equal(p.open_source, false);
  assert.equal(p.pricing_model, '订阅');
  assert.deepEqual([p.prices[0].price, p.prices[0].currency, p.prices[0].period], [129, 'USD', 'year']);
  assert.equal(p.features.lan_transfer.value, 'yes');
  assert.match(p.features.lan_transfer.note, /兼容.*Bambu Lab、Creality 和 Snapmaker.*许可证/);
  assert.match(p.free_tier_limits, /定期联网.*离线许可/);
});

test('Lychee distinguishes free export and account-gated offline use', () => {
  const p = read('../../categories/3d-print-slicers.json').products.find(p => p.id === 'lychee-slicer');
  const en = read('../src/i18n/3d-print-slicers-en.json');
  assert.equal(p.latest_release, '8.0.8');
  assert.equal(p.latest_release_date, '2026-12-23');
  assert.match(p.summary,/Windows 8\.0\.5 安装包被替换/);
  assert.match(p.free_tier_limits,/不提供自动更新.*2026-11-30 12:00 至 12-03 19:00.*macOS\/Linux.*只下载未运行.*运行过.*安装失败.*卸载、升级或杀毒不足/);
  assert.match(en[p.free_tier_limits], /not offered as an automatic update.*November 30 at 12:00 and December 3 at 19:00.*macOS\/Linux.*never run.*installation failed.*does not ensure cleanup/);
  assert.ok(p.sources.includes('https://lychee.co/whats-new/lychee-slicer-8-0-5-security-notice'));
  assert.ok(p.sources.includes('https://lychee.co/changelogs/lychee-slicer-8-0-8'));
  assert.match(p.free_tier_limits, /联网登录.*离线最多 7 天.*macOS 13/);
  assert.match(en[p.free_tier_limits], /Offline use lasts up to seven days/);
  assert.equal(p.features.support_control.value, 'paid');
  assert.equal(p.features.multi_material.value, 'unknown');
  assert.equal(p.features.lan_transfer.value, 'partial');
  assert.deepEqual(p.prices.map(({price,period})=>[price,period]), [[0,null],[9.99,'month'],[99.9,'year']]);
});
