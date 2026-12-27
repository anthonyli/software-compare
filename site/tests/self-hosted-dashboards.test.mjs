import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/self-hosted-dashboards.json'),e=json('site/src/i18n/self-hosted-dashboards-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('self-hosted dashboards distinguish launchers, auth, local backup and access to integration secrets',()=>{
 const [h,ho,d,he,hm,g]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['homepage-dashboard','homarr','dashy','heimdall-dashboard','homer-dashboard','glance-dashboard']);
 assert.equal(h.license,'GPL-3.0');assert.match(h.free_tier_limits,/v2 起可启用密码或 OIDC/);assert.match(h.features.privacy.note,/socket proxy/);
 assert.equal(ho.features.docker.value,'yes');assert.match(ho.features.docker.note,/用户选择后再创建入口/);assert.match(ho.features.backup.note,/SQLite.*加密集成凭据/);assert.match(ho.features.privacy.note,/同时获得看板中集成的读取权限/);
 assert.match(d.features.auth.note,/仅客户端登录不足/);assert.match(d.free_tier_limits,/个人免费/);
 assert.match(he.features.backup.note,/JSON 或含图标 ZIP/);
 assert.equal(hm.features.auth.value,'partial');assert.match(hm.features.privacy.note,/API 密钥可能暴露/);
 assert.equal(g.license,'AGPL-3.0');assert.equal(g.features.docker.value,'partial');assert.match(g.free_tier_limits,/API 限额/);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.ok(p.sources.length>=4&&p.sources.every(u=>u.startsWith('https://')));assert.ok(p.github_stars>0);assert.match(p.latest_release_date,/^2026-\d\d-\d\d \d\d:\d\d$/);assert.equal(p.prices[0].price,'0');assert.equal(logos[p.id],undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,p.pricing_model,...p.prices.flatMap(x=>[x.plan,x.note].filter(Boolean)),...Object.values(p.features).map(x=>x.note)]) {assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"web-analytics", "self-hosted-dashboards"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-self-hosted-dashboard-notes/);
 for(const n of ['wash','dots','soft'])assert.ok(read('site/public/categories/self-hosted-dashboards.svg').includes('id="'+n+'-self-hosted-dashboards"'));
});
