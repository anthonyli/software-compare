import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/cloud-team-project-management.json'),e=json('site/src/i18n/cloud-team-project-management-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('cloud project management distinguishes free caps, annual seats, automation units and actual capabilities',()=>{
 const [j,l,t,a,cu,m]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['jira-cloud','linear','trello','asana-work-management','clickup','monday-work-management']);
 assert.match(j.free_tier_limits,/150 自动化步骤/);assert.match(j.free_tier_limits,/2026-12-03/);assert.match(j.free_tier_limits,/2029-03-28 到期只读/);
 assert.match(l.free_tier_limits,/250 issues/);assert.equal(l.prices[1].price,'120');assert.equal(l.prices[1].period,'year');assert.equal(l.features.time.value,'partial');assert.match(l.features.gantt.note,/单个 issue 不在时间线/);
 assert.match(t.free_tier_limits,/250 command runs/);assert.match(t.features.export.note,/不可以|不可直接还原看板/);assert.equal(t.prices[1].price,'60');
 assert.match(a.free_tier_limits,/2 席起 \$263\.76\/年/);assert.equal(a.features.time.value,'paid');assert.equal(a.prices[3].price,'299.88');
 assert.equal(cu.prices[1].price,'108');assert.match(cu.price_summary,/旧 Unlimited 仅已有方案/);assert.match(cu.free_tier_limits,/Brain² Premium/);assert.match(cu.features.automation.note,/100 actions\/月、5 条启用规则/);assert.match(cu.features.api.note,/100\/300\/1000\/5000/);
 assert.match(m.free_tier_limits,/最低 3 席/);assert.match(m.free_tier_limits,/6 人应选 10 席/);assert.equal(m.prices[2].price,'144');assert.equal(m.features.scrum.value,'partial');
 for(const p of c.products){assert.equal(p.open_source,false);assert.equal(p.github_url,null);assert.equal(p.github_stars,null);assert.equal(p.latest_release,null);assert.equal(p.features.self_host.value,'no');assert.equal(logos[p.id],({"linear": "https://static.linear.app/design-assets/Linear-Brand-Assets.zip?v=3", "jira-cloud": "https://dam-cdn.atl.orangelogic.com/AssetLink/45410c152o0q10q2c48ufq5kqt6bdps3.svg", "trello": "https://dam-cdn.atl.orangelogic.com/AssetLink/13f8ek1kr51t2071yg5l2xq64688r88v.svg"})[p.id]);assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));for(const k of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"self-hosted-project-management", "cloud-team-project-management", "calendar-management-tools"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-cloud-team-project-management-notes/);
});
