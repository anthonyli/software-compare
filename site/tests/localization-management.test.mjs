import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/localization-management.json'),e=read('site/src/i18n/localization-management-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('localization billing has genuinely different units, regional prices and data boundaries',()=>{
 const [w,t,cr,l,p]=c.products;assert.deepEqual(c.products.map(x=>x.id),['weblate','tolgee','crowdin','lokalise','poeditor']);assert(w.open_source);assert.equal(w.license,'GPL-3.0-or-later');assert.match(w.free_tier_limits,/源字符串×（目标语言数\+1）/);assert.equal(w.prices.find(x=>x.plan==='10k annual').price,'470');
 assert.equal(t.source_availability,'partial');assert.equal(t.open_source,false);assert.match(t.free_tier_limits,/断网 2 天后付费功能暂停/);assert.match(t.free_tier_limits,/账期末按实际词数升级/);assert.equal(t.features.mcp.value,'yes');
 assert.match(cr.free_tier_limits,/免费用户的译文捐入 Crowdin 翻译记忆库/);assert.match(cr.free_tier_limits,/10 天调整/);assert.match(cr.free_tier_limits,/1,000,001 次请求收 US\$6/);assert.match(cr.free_tier_limits,/10GB 加 1 字节收 US\$4/);assert.equal(cr.prices.find(x=>x.plan==='Pro annual from').price,'900');
 assert.equal(l.pricing_model,'订阅');assert.match(l.free_tier_limits,/年度 processed words/);assert.match(l.free_tier_limits,/相应功能暂停/);assert.equal(l.prices.find(x=>x.plan==='Explorer annual').price,'1788');
 assert.match(p.free_tier_limits,/术语数\+各语言已填译文数/);assert.match(p.free_tier_limits,/每 token 60 次\/分钟/);assert.equal(p.prices.find(x=>x.plan==='Start annual').price,'204');assert.equal(p.features.glossary.value,'partial');
 for(const x of c.products){assert.deepEqual(Object.keys(x.features),c.features.map(f=>f.key));assert(x.sources.length>=5);for(const k of [x.summary,x.price_summary,x.free_tier_limits,...(x.latest_release_date_note?[x.latest_release_date_note]:[]),...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)]){assert.equal(typeof e[k],'string',k);assert.doesNotMatch(e[k],/[\u4e00-\u9fff]/,k)}}
});
test('Crowdin exact media mark; all unverifiable assets remain site defaults and category in developer group',()=>{
 assert.equal(logos.crowdin,'https://support.crowdin.com/using-logo/');const b=fs.readFileSync(new URL('../public/product-logos/crowdin.webp',import.meta.url));assert.equal(createHash('sha256').update(b).digest('hex'),'19bfcc338a0d3bed4dd1a133495b5226f8e52ffd56cb4d11744ffe16657f65c7');for(const x of ['weblate','tolgee','lokalise','poeditor'])assert.equal(logos[x],undefined);
 const config=fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8');assert.match(config,/id: "dev",[\s\S]*?slugs: \[[^\]]*"localization-management"/);assert.match(fs.readFileSync(new URL('../public/categories/localization-management.svg',import.meta.url),'utf8'),/viewBox="0 0 480 260"/);
});
