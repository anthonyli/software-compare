import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/website-cms.json'),e=json('site/src/i18n/website-cms-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('Website CMS distinguishes hosting, translations, approvals, headless and data',()=>{
 const [w,d,j,g,t,gr]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['wordpress','drupal','joomla','ghost','typo3','grav']);
 assert.equal(w.license,'GPL-2.0-or-later');assert.match(w.free_tier_limits,/WordPress.com 托管不是/);assert.equal(w.features.multilingual.value,'partial');assert.match(w.features.editor.note,/区块主题/);
 assert.equal(d.latest_release_date,'2026-12-17 01:53');assert.match(d.free_tier_limits,/不等于 Drupal core 默认包括 Canvas/);assert.match(d.features.workflow.note,/Content Moderation/);
 assert.match(j.free_tier_limits,/每30天登录续期/);assert.match(j.free_tier_limits,/500MB/);assert.match(j.free_tier_limits,/手机短信验证/);assert.match(j.features.api.note,/非完整匿名前端/);
 assert.equal(g.license,'MIT');assert.match(g.free_tier_limits,/14天试用到期不自动扣款/);assert.match(g.free_tier_limits,/数据|内容保留45天/);assert.match(g.free_tier_limits,/Business 页头1000与表格10000不同/);assert.match(g.free_tier_limits,/Stripe 手续费/);assert.deepEqual(g.prices.slice(2).map(p=>[p.price,p.period]),[['216','year'],['348','year'],['2388','year']]);
 assert.match(t.features.api.note,/没有开箱即用页面 JSON API/);assert.match(t.features.workflow.note,/系统扩展/);assert.match(t.free_tier_limits,/2029年6月/);assert.match(gr.free_tier_limits,/Revisions Pro 付费插件/);assert.equal(gr.features.workflow.value,'partial');assert.match(gr.features.api.note,/Agent 继承用户权限/);
 for(const x of c.products){assert.equal(x.open_source,true);assert.deepEqual(Object.keys(x.features),c.features.map(y=>y.key));assert.ok(x.sources.length>=5&&x.sources.every(u=>u.startsWith('https://')));assert.ok(x.github_stars>0);assert.match(x.latest_release_date,/^2026-\d\d-\d\d(?: \d\d:\d\d)?$/);assert.equal(logos[x.id],undefined);for(const s of [x.summary,x.price_summary,x.free_tier_limits,...x.prices.flatMap(i=>[i.plan,i.note]),...Object.values(x.features).map(i=>i.note)]){assert.equal(typeof e[s],'string',s);assert.doesNotMatch(e[s],/[\u4e00-\u9fff]/,s)}}
 assert.match(read('site/src/config.ts'),/"code-formatters-linters", "website-cms", "documentation-site-generators", "static-site-generators", "git-clients"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-website-cms-notes/);
});
