import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/time-tracking-tools.json'),en=read('site/src/i18n/time-tracking-tools-en.json');
const [a,t,k,m]=c.products;
test('time tracking tools distinguish personal activity, time entry, approvals and billing',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['activitywatch','toggl','clockify','kimai']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3)}
 assert.equal(a.license,'MPL-2.0');assert.match(a.free_tier_limits,/aw-sync 自身不传输网络数据/);assert.match(a.free_tier_limits,/删除事件不自动同步/);
 assert.match(t.free_tier_limits,/每组织每月 30 次，与 Web 端共用/);assert.match(t.free_tier_limits,/每人每组织每周 \$0\.20/);
 assert.match(k.free_tier_limits,/所有者加 4 位活跃成员/);assert.match(k.free_tier_limits,/不是自动删除旧工时/);
 assert.equal(m.license,'AGPL-3.0-or-later');assert.match(m.free_tier_limits,/部分高级功能需另购插件/);assert.equal(m.prices[1].currency,'EUR');
});
test('time tracking data has bilingual notes and office grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,...(p.latest_release_date_note?[p.latest_release_date_note]:[]),...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"mind-mapping-tools", "note-taking", "time-tracking-tools"/);
 assert.match(t('site/src/i18n/labels.ts'),/"time-tracking-tools": \{ zh: "时间追踪与工时统计", en: "Time tracking and timesheets" \}/);
 assert.match(t('site/public/categories/time-tracking-tools.svg'),/viewBox="0 0 480 260"/);
});

test('Clockify free and personal-device logging distinguish professional-use eligibility from household tracking',()=>{
 assert.match(k.free_tier_limits,/2026-04-30，含免费服务及试用/);
 assert.match(k.free_tier_limits,/不授权与商业或职业无关的个人或家庭使用/);
 assert.match(k.free_tier_limits,/自由职业者或自雇个人.*不必有正式公司名/);
 assert.match(k.features.personal_activity.note,/仍受职业\/商业用途条款约束/);
 assert.match(k.prices[0].note,/职业\/商业使用条款/);
 assert.match(en[k.free_tier_limits],/including free services and trials.*do not authorize personal or household use.*freelancers or self-employed individuals/);
 for(const url of ['https://cake.com/terms','https://cake.com/help/getting-started/sign-up-at-cake-com/','https://clockify.me/help/administration/payment-process'])assert(k.sources.includes(url));
 assert.equal(k.verified_at,'2026-12-25'); // Notes review does not change the prior pricing verification date.
 assert.deepEqual(k.prices.slice(1).map(x=>x.price),['47.88','65.88','95.88','143.88']);
});
