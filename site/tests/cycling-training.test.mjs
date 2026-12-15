import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const cat=JSON.parse(fs.readFileSync(new URL('../../categories/cycling-tools.json',import.meta.url)));const readEn=file=>JSON.parse(fs.readFileSync(new URL('../src/i18n/'+file,import.meta.url)));const en={...readEn('content-en.json'),...readEn('public-content-en.json'),...readEn('cycling-tools-en.json')};
test('cycling platforms distinguish Virtual and paid custom slots',()=>{for(const id of ['trainingpeaks','mywhoosh']){const p=cat.products.find(p=>p.id===id);assert(p);assert.equal(p.open_source,false);for(const s of [p.summary,p.price_summary,p.free_tier_limits,p.pricing_model,...Object.values(p.features).map(f=>f.note||'')])if(/[\u4e00-\u9fff]/.test(s))assert(en[s]);}const t=cat.products.find(p=>p.id==='trainingpeaks');assert.equal(t.features.indoor_trainer.value,'partial');assert(!t.platforms.includes('macOS'));const m=cat.products.find(p=>p.id==='mywhoosh');assert.equal(m.features.activity_import.value,'unknown');assert.match(m.price_summary,/槽位/);});

test('GoldenCheetah distinguishes local file import from future training plans', () => {
  const p = cat.products.find(p => p.id === 'goldencheetah');
  const {activity_import, training_calendar} = p.features;
  assert.equal(activity_import.value, 'yes');
  assert.equal(training_calendar.value, 'yes');
  assert.match(activity_import.note, /本地 FIT、TCX、GPX.*实测功率.*不会.*补齐/);
  assert.match(en[activity_import.note], /local activity files.*FIT, TCX and GPX.*missing from the file/);
  assert.match(training_calendar.note, /未来训练.*计划执行情况.*匹配.*标记完成/);
  assert.match(en[training_calendar.note], /future workouts.*plan adherence.*matches.*complete/);
  assert(p.sources.includes('https://github.com/GoldenCheetah/GoldenCheetah/releases/tag/v3.8'));
});
