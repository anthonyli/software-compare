import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/nas-operating-systems.json'),e=json('site/src/i18n/nas-operating-systems-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('NAS operating systems distinguish redundancy vs backup, release channels, core licensing and paid limits',()=>{
 const [tn,u,omv,x,r,z,f]=c.products;assert.deepEqual(c.products.map(x=>x.id),['truenas-ce','unraid','openmediavault','xigmanas','rockstor','zimaos','fnos']);
 assert.match(c.notes,/不能替代独立备份/);assert.match(tn.free_tier_limits,/普通用户推荐 25.10.10/);assert.match(tn.free_tier_limits,/Early Access/);
 assert.equal(u.latest_release,'7.4.1');assert.match(u.free_tier_limits,/到期阵列停止/);assert.match(u.free_tier_limits,/到期不是软件停用/);assert.deepEqual(u.prices.filter(p=>p.currency==='USD').map(p=>p.price),['49','109','249','36']);
 assert.match(omv.free_tier_limits,/7.x 已于 2026-06-10/);assert.match(omv.latest_release_date_note,/非已确认安装包/);
 assert.equal(x.latest_release,'14.5.0.5.10747');assert.equal(x.github_stars,null);
 assert.match(r.free_tier_limits,/自愿，不要求订阅/);assert.match(r.latest_release_date_note,/RC6/);assert.equal(r.features.zfs.value,'no');
 assert.equal(z.open_source,false);assert.match(z.price_summary,/4 块硬盘 \/ 3 名成员/);assert.equal(z.prices.find(p=>p.currency==='USD').price,'29');assert.match(z.free_tier_limits,/不能按 CasaOS/);
 assert.equal(f.open_source,false);assert.match(f.price_summary,/商用需购买授权/);assert.match(f.free_tier_limits,/每31天重置/);assert.match(f.free_tier_limits,/降至基础带宽/);assert.match(f.features.backup.note,/不覆盖网络、账号/);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.ok(p.sources.length>=3&&p.sources.every(u=>u.startsWith('https://')));if(p.github_url)assert.ok(p.github_stars>0);else assert.equal(p.github_stars,null);assert.equal(logos[p.id],undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,p.pricing_model,...p.prices.flatMap(x=>[x.plan,x.note].filter(Boolean)),...Object.values(p.features).map(x=>x.note)]) {assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"terminal-file-managers", "nas-operating-systems"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-nas-os-notes/);
 for(const n of ['wash','dots','soft'])assert.ok(read('site/public/categories/nas-operating-systems.svg').includes('id="'+n+'-nas-operating-systems"'));
});
