import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),c=json('categories/mobile-screen-mirroring.json'),e=json('site/src/i18n/mobile-screen-mirroring-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('phone mirroring distinguishes OS, connection, controls and consent',()=>{
 const [s,q,v,a,m,d]=c.products;
 assert.deepEqual(c.products.map(x=>x.id),['scrcpy','qtscrcpy','vysor','iphone-mirroring','phone-link','airdroid-cast']);
 assert.equal(s.license,'Apache-2.0');assert.match(s.free_tier_limits,/OTG 仅控制不投屏/);assert.equal(s.features.ios.value,'no');assert.equal(s.features.audio.value,'partial');assert.equal(s.id,json('docs/research/taxonomy-1960/remote-desktop.json').products.find(x=>x.id==='scrcpy').id);assert.ok(logos[s.id]);
 assert.equal(q.latest_release,'4.2.1');assert.match(q.free_tier_limits,/不属于 QtScrcpy 本体/);assert.match(q.features.audio.note,/外部 sndcpy/);
 assert.equal(v.features.wireless.value,'paid');assert.match(v.free_tier_limits,/旧地区页面数值不作为当前价/);assert.match(v.features.privacy.note,/不应公开/);
 assert.equal(a.features.remote.value,'no');assert.match(a.free_tier_limits,/欧盟不可用/);assert.match(a.free_tier_limits,/摄像头\/麦克风不支持/);
 assert.equal(m.features.ios.value,'no');assert.match(m.free_tier_limits,/仅指定机型和地区/);assert.match(m.features.privacy.note,/2FA 短信/);
 assert.deepEqual(d.prices.filter(x=>x.period==='year').map(x=>x.price),['19.99','29.99','359.99']);assert.equal(d.features.input_control.value,'paid');assert.match(d.free_tier_limits,/现代 Mac 不承诺 iPhone 控制/);assert.match(d.features.privacy.note,/官方称远程/);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert.ok(p.sources.length>=3&&p.sources.every(u=>u.startsWith('https://')));if(p.github_url){assert.ok(p.github_stars>0);assert.match(p.latest_release_date,/^2026-\d\d-\d\d \d\d:\d\d$/)}else{assert.equal(p.latest_release_date,null);assert.equal(p.github_stars,null)}if(p.id!=='scrcpy')assert.equal(logos[p.id],undefined);for(const k of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(x=>x.note)]){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"api-gateways", "api-documentation-tools"(?:, "headless-commerce")?, "mobile-screen-mirroring"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-mobile-mirroring-notes/);
});
