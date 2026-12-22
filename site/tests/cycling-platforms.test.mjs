import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const cat=JSON.parse(fs.readFileSync(new URL('../../categories/cycling-tools.json',import.meta.url)));const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/content-en.json',import.meta.url)));
test('cycling platforms separate subscriptions, refunds and hardware control',()=>{for(const id of ['trainerroad','strava']){const p=cat.products.find(p=>p.id===id);assert(p);assert(p.sources.length>=4);for(const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note||'')])if(/[\u4e00-\u9fff]/.test(s))assert(en[s]);}const s=cat.products.find(p=>p.id==='strava');assert.equal(s.features.power_analysis.value,'paid');assert.equal(s.features.indoor_trainer.value,'unknown');assert.equal(cat.products.find(p=>p.id==='goldencheetah').collected_at,'2026-11-15');});

test('MyWhoosh custom slots do not accrue and expired plans are not guaranteed to remain', () => {
 const p = cat.products.find(({id}) => id === 'mywhoosh');
 const d = JSON.parse(fs.readFileSync(new URL('../src/i18n/cycling-tools-en.json', import.meta.url)));
 const note = p.features.training_calendar.note;
 assert.equal(p.features.training_calendar.value, 'partial');
 assert.match(note, /验证邮箱.*不按月累积.*可能被锁.*冷静期过后可能删除、归档或限制访问/);
 assert.match(d[note], /requires email verification.*does not accrue month to month.*may be locked.*retention is not guaranteed/);
});
