import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/audio-editors.json'), en=read('site/src/i18n/audio-editors-en.json');
test('Ardour separates GPL source, demo, paid installer, upgrades and optional ongoing support',()=>{
 const p=c.products.find(p=>p.id==='ardour');
 assert.equal(p.open_source,true);assert.equal(p.license,'GPL-2.0-or-later');assert.equal(p.pricing_model,'开源源码免费 / 官方完整安装包付费');assert.equal(p.verified_at,'2026-12-24');
 assert.match(p.free_tier_limits,/每 10 分钟.*静音.*不是完整免费安装包/);assert.match(p.free_tier_limits,/取消后已装完整版本仍可正常运行.*不需要续订/);
 const perMonth=p.prices.filter(x=>x.period==='month');assert.deepEqual(perMonth.map(x=>x.price),['1','4','10','50']);for(const [i,n] of [12,48,120,600].entries())assert.match(perMonth[i].note,new RegExp('US\\$'+n));
 assert.deepEqual(p.prices.slice(1,3).map(x=>[x.price,x.period]),[['1',null],['45',null]]);
 assert.match(p.prices[1].note,/不含下一个主版本/);assert.match(p.prices[2].note,/下一个主版本.*nightly/);
 const src=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for (const s of [p.pricing_model,p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note])]){assert.equal(clean(s),s);assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
 assert.match(fs.readFileSync(new URL('../src/i18n/labels.ts',import.meta.url),'utf8'), /"开源源码免费 \/ 官方完整安装包付费": "Free source \/ paid full official installer"/);
});
