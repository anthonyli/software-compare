import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url)));
test('disk analysis catalog distinguishes paid deletion, duplicate hypotheses and cloud scope',()=>{
 const d=read('../../categories/disk-space-analyzers.json'),tr=read('../src/i18n/disk-space-analyzers-en.json'),old=read('../../docs/research/taxonomy-1962/cleaners.json');
 assert.deepEqual(d.products.map(p=>p.id),['daisydisk','grandperspective','wiztree','windirstat','ncdu','qdirstat','filelight','baobab','dua-cli','gdu']);
 for(const p of d.products){assert.deepEqual(Object.keys(p.features).sort(),d.features.map(f=>f.key).sort());assert(p.sources.length>=4);assert.equal(p.verified_at,p.id==='gdu'?'2026-12-30':p.id==='daisydisk'?'2026-12-25':'2026-12-24');}
 const [dd,gp,wiz,w,n]=d.products;assert.equal(dd.features.manual_delete.value,'paid');assert.match(dd.free_tier_limits,/不限时间.*无需信用卡.*不自动扣费.*App Store.*反向需重新购买/);assert.equal(dd.features.duplicate_detection.value,'no');assert.match(dd.features.network_cloud.note,/iCloud 只能查本地缓存/);assert.match(dd.free_tier_limits,/4\.34\.5.*均要求 macOS 12 或更高.*旧 4\.25 的 macOS 10\.13/);assert.equal(dd.latest_release_date,'2026-12-14');assert.match(dd.latest_release_date_note,/美国 Mac App Store 同版本记录为 2026-12-18/);assert.match(tr[dd.latest_release_date_note],/December 18, 2026/);assert(dd.sources.includes('https://www.daisydiskapp.com/support/pricing'));assert(dd.sources.includes('https://apps.apple.com/us/app/daisydisk/id411643860?mt=12'));
 assert.equal(gp.open_source,true);assert.equal(gp.license,'GPL-2.0');assert.match(gp.free_tier_limits,/文件夹.*未扫描/);assert.match(gp.features.network_cloud.note,/不等于直接云 API/);
 assert.deepEqual(wiz.platforms,['Windows','macOS','Linux']);assert.equal(wiz.features.duplicate_detection.value,'partial');assert.match(wiz.features.duplicate_detection.note,/没有内容比较/);assert.match(wiz.free_tier_limits,/免费仅个人使用.*一年内发布的版本/);assert.deepEqual(wiz.prices.slice(1).map(x=>x.price),['25','100','200','350','500','750','1800']);
 assert.match(w.features.duplicate_detection.note,/稀疏哈希只标记可能重复/);assert.equal(w.license,old.products.find(p=>p.id===w.id).license);assert.equal(n.features.visualization.value,'no');assert.match(n.free_tier_limits,/导入扫描报告时禁用删除/);assert(old.products.some(p=>p.id===n.id));
 const [, , , , , q, f, b, dua]=d.products;
 assert.deepEqual(q.platforms,['Linux','BSD','macOS']);assert.match(q.free_tier_limits,/不是主项目直接发行/);assert.match(q.features.network_cloud.note,/没有 KDE KIO/);
 assert.equal(f.license,'GPL-2.0-or-later');assert.match(f.free_tier_limits,/Windows 稳定安装包来源未核实/);assert.equal(f.features.allocated_size.value,'unknown');
 assert.equal(b.license,'GPL-2.0-or-later');assert.match(b.features.allocated_size.note,/回退为逻辑大小/);assert.equal(b.features.allocated_size.value,'partial');
 assert.equal(dua.license,'MIT');assert.match(dua.features.allocated_size.note,/部分共享块不去重/);assert.equal(dua.features.duplicate_detection.value,'no');assert.match(dua.features.scan_report.note,/清理候选模式不支持快照导入或导出/);
 const existingDua=old.products.find(p=>p.id===dua.id);assert.equal(existingDua.latest_release,dua.latest_release);assert.equal(existingDua.license,dua.license);
  const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const raw of [d.notes,...d.features.map(f=>f.label),...d.products.flatMap(p=>[p.summary,p.free_tier_limits,p.price_summary,p.pricing_model,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(f=>f.note)])]){const key=clean(raw);assert.equal(key,raw);assert(tr[key],key);assert.doesNotMatch(tr[key],/[\u4e00-\u9fff]/);}
});
