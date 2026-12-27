import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
const json=p=>JSON.parse(read(p));
const c=json('categories/nearby-file-transfer.json');const en=json('site/src/i18n/nearby-file-transfer-en.json');
test('nearby transfer distinguishes local, relay, platform, trust, and cloud QR limits',()=>{
 const [local,pair,kde,warp,apple,quick]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['localsend','pairdrop','kde-connect','warpinator','apple-airdrop','google-quick-share']);
 assert.equal(local.features.offline.value,'yes');assert.equal(local.features.cross_network.value,'no');assert.match(local.features.encryption.note,/HTTPS/);
 assert.equal(pair.features.offline.value,'partial');assert.match(pair.features.cross_network.note,/TURN/);assert.match(pair.features.encryption.note,/不能声称完全零信任/);
 assert.equal(kde.source_repo_label,'KDE Invent');assert.equal(kde.github_url,null);assert.equal(kde.latest_release,'26.12.0');assert.match(kde.free_tier_limits,/iOS/);
 assert.deepEqual(warp.platforms,['Linux']);assert.match(warp.free_tier_limits,/第三方/);assert.match(warp.features.confirmation.note,/60 分钟/);
 assert.match(apple.features.cross_network.note,/互联网/);assert.match(apple.features.confirmation.note,/AirDrop 代码/);assert.equal(apple.open_source,false);
 assert.equal(quick.features.offline.value,'partial');assert.match(quick.summary,/Pixel 8a/);assert.match(quick.free_tier_limits,/10GB\/24 小时、每次 1000 文件、最多 20 个接收方/);assert.match(quick.free_tier_limits,/Google 服务器保留 24 小时/);
 const logo=json('site/src/lib/product-logo-sources.json');
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert.ok(p.sources.length>=4&&p.sources.every(s=>s.startsWith('https://')));assert.equal(logo[p.id],p.id==='warpinator'?"https://raw.githubusercontent.com/linuxmint/warpinator/ec4983883021bc989f9ddd416810a0c8f4f14947/data/icons/hicolor/256x256/apps/org.x.Warpinator.png":p.id==='kde-connect'?"https://raw.githubusercontent.com/KDE/kdeconnect-kde/0cd5d284ca5828d7bd98afe98ead529cc72ccf0e/icons/app/sc-apps-kdeconnect.svg":undefined);for(const s of [p.summary,p.price_summary,p.free_tier_limits,p.pricing_model,p.latest_release_date_note,...p.prices.flatMap(x=>[x.plan,x.note]),...Object.values(p.features).map(f=>f.note)]){assert.equal(typeof en[s],'string',s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s)}}
 assert.match(read('site/src/config.ts'),/"file-sync", "webpage-archiving", "nearby-file-transfer"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-nearby-transfer-notes/);
 for(const f of c.features)assert.match(read('site/src/i18n/labels.ts'),new RegExp('nearby-file-transfer:'+f.key));
});
