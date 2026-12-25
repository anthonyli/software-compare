import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/habit-tracking-tools.json'),en=read('site/src/i18n/habit-tracking-tools-en.json');
const [l,h,s,k]=c.products;
test('habit tracking tools distinguish local data, schedules, exports and paid limits',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['loop-habit-tracker','habitica','streaks','habitkit']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(l.license,'GPL-3.0-or-later');assert.match(l.free_tier_limits,/无需网络或账户/);
 assert.match(h.free_tier_limits,/GPL v3 仅适用于代码/);assert.match(h.free_tier_limits,/历史 CSV 仅 Habits 与 Dailies/);
 assert.match(s.free_tier_limits,/最多 24 项习惯/);assert.match(s.free_tier_limits,/可离线完成/);
 assert.match(k.free_tier_limits,/免费 4 项活跃习惯/);assert.match(k.free_tier_limits,/备份不等于实时多设备同步/);
});
test('habit tracker facts have bilingual notes and lifestyle grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"fitness-training", "habit-tracking-tools", "cycling-tools"/);
 assert.match(t('site/src/i18n/labels.ts'),/"habit-tracking-tools": \{ zh: "习惯养成与目标追踪", en: "Habit tracking and goals" \}/);
 assert.match(t('site/public/categories/habit-tracking-tools.svg'),/viewBox="0 0 480 260"/);
});
