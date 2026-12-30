import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync,readdirSync } from "node:fs";
import { macUtilityTaskIds, macUtilityRelated, macUtilityTasks } from "../src/lib/mac-utility-tasks.mjs";
const read=p=>JSON.parse(readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const category=read('categories/mac-utilities.json');
const expected={
  window:['alttab'],
  menu:['ice-menubar','hidden-bar','thaw','bartender-7','barbee','onlyswitch'],
  monitor:['mac-stats','thaw','istat-menus','menumeters','onlyswitch']
};
test("Mac curated category uses actual supported task rather than inventing substitute categories",()=>{
  const keys=new Set(category.features.map(f=>f.key));
  assert.equal(category.products.length,10);
  for(const task of macUtilityTasks){
    assert.ok(task.features.every(f=>keys.has(f)));
    const matches=category.products.filter(p=>macUtilityTaskIds(p.features).includes(task.value)).map(p=>p.id);
    assert.deepEqual(matches,expected[task.value]);
    assert.ok(task.label && task.labelEn);
  }
  assert.deepEqual(macUtilityTaskIds({window_switch:{value:'unknown'},menu_hide:{value:'no'},menu_search:{value:'na'}}),[]);
  assert.deepEqual(macUtilityTaskIds({menu_hide:{value:'partial'},system_monitor:{value:'yes'}}),['menu','monitor']);
  assert.deepEqual(macUtilityTaskIds(undefined),[]);
  const available=new Set([
    ...read('data.json').categories.map(c=>c.category_slug),
    ...readdirSync(new URL('../../categories/',import.meta.url)).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5))
  ]);
  assert.equal(new Set(macUtilityRelated.map(link=>link.slug)).size,macUtilityRelated.length);
  for(const l of macUtilityRelated) assert.ok(available.has(l.slug)&&l.label&&l.labelEn,l.slug);
});
test("Mac free filter uses the existing canonical full-free pricing enum",()=>{
  const free=category.products.filter(p=>p.pricing_model==='完全免费');
  assert.deepEqual(free.map(p=>p.id),['alttab','ice-menubar','hidden-bar','mac-stats','thaw','menumeters','onlyswitch']);
  assert.ok(free.every(p=>p.open_source));
  const stats=free.find(p=>p.id==='mac-stats');
  assert.match(stats.price_summary,/本地 Stats 免费开源.*远程 System Stats 是独立免费增值 SaaS/);
  assert.match(stats.free_tier_limits,/远程硬件传感器为 SaaS 付费档/);
  const crossListedStats=read('categories/hardware-system-monitors.json').products.find(p=>p.id==='mac-stats');
  assert.equal(crossListedStats.pricing_model,stats.pricing_model);
  assert.equal(crossListedStats.price_summary,stats.price_summary);
  assert.equal(category.products.find(p=>p.id==='barbee').pricing_model,'免费试用后付费');
});

test("Thaw 3.0.2 distinguishes operating-system branches, permission scopes and optional system monitoring",()=>{
  const thaw=category.products.find(p=>p.id==='thaw');
  const en=read('site/src/i18n/mac-utilities-en.json');
  assert.equal(thaw.latest_release,'3.0.2');
  assert.equal(thaw.latest_release_date,'2026-12-23');
  assert.match(thaw.free_tier_limits,/macOS 14 可用旧版 1\.2\.0；macOS 15 的 2\.2 仍为预发行；macOS 26 用稳定版 2\.1\.0；macOS 27 用稳定版 3\.0\.2/);
  assert.match(thaw.free_tier_limits,/整台 Mac.*System & App Protection Override.*布局文件授权.*拒绝时才提供完全磁盘访问.*屏幕录制可选/);
  assert.equal(thaw.features.system_monitor.value,'partial');
  assert.match(thaw.features.system_monitor.note,/Thaw 3.*可选 Widgets.*CPU.*不等于完整硬件监控/);
  assert.deepEqual(macUtilityTaskIds(thaw.features),['menu','monitor']);
  assert.match(en[thaw.free_tier_limits],/whole-Mac grant.*Full Disk Access is offered only as a fallback.*Screen Recording is optional/);
  assert.match(en[thaw.features.system_monitor.note],/optional Widgets.*not full hardware monitoring/);
  assert.match(en[thaw.price_summary],/network requests for updates and release notes can be disabled/);
  for(const url of ['https://www.getthaw.app/docs/thaw/versions','https://www.getthaw.app/docs/thaw/permissions','https://www.getthaw.app/changelog/3.0.0','https://www.getthaw.app/changelog/3.0.2'])assert.ok(thaw.sources.includes(url));
});
