import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/podcast-clients.json'),en=read('site/src/i18n/podcast-clients-en.json');
const [a,p,o,ap,s]=c.products;
test('podcast clients distinguish RSS, regional eligibility, AI and MCP scopes',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['antennapod','pocket-casts','overcast','apple-podcasts','snipd']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=5);}
 assert.equal(a.open_source,true);assert.match(a.free_tier_limits,/不自带 AI 语音转录/);assert.equal(a.pricing_model,'完全免费');
 assert.match(p.free_tier_limits,/公共只读 MCP 不需账户、Plus 或 Patron/);assert.match(p.free_tier_limits,/不返回逐字稿或音频/);assert.equal(p.prices[1].price,'39.99');assert.equal(p.prices[3].price,'99.99');
 assert.match(o.free_tier_limits,/服务端仍存储节目、收听状态/);
 assert.match(ap.free_tier_limits,/中国大陆支持免费音频播客/);assert.match(ap.free_tier_limits,/中文和日语不在当前名单/);
 assert.match(s.free_tier_limits,/独立月 credits，不等于应用 900 分钟/);assert.match(s.free_tier_limits,/26 种不含中文和日语/);
});
test('podcast clients bilingual details and exact official press icon',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(y=>y.note),...Object.values(p.features).map(y=>y.note)].filter(Boolean))]){assert.equal(typeof en[x],'string',x);assert(en[x].length);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const logos=read('site/src/lib/product-logo-sources.json');
 assert.equal(logos.antennapod,'https://antennapod.org/assets/branding/logos/logo-icon.png');
 assert.equal(logos['pocket-casts'],"https://blog.pocketcasts.com/wp-content/uploads/2026/10/pc_press_kit.zip");for(const id of ['overcast','apple-podcasts','snipd'])assert.equal(logos[id],undefined);
 const icon=fs.readFileSync(new URL('../public/product-logos/antennapod.webp',import.meta.url));
 assert.equal(icon.subarray(0,4).toString(),'RIFF');assert.equal(icon.subarray(8,12).toString(),'WEBP');assert(icon.length<=24576);
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"music-streaming", "podcast-clients"/);
});
