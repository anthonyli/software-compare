import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/local-music-players.json'),en=read('site/src/i18n/local-music-players-en.json');
const [f,m,a,s,u,d]=c.products;
test('local music players distinguish license, OS and purchases',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['foobar2000','musicbee','aimp','strawberry-music-player','audacious','doppler-music']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(p.sources.length>=3);}
 assert.equal(f.open_source,false);assert.match(f.free_tier_limits,/Linux 通过 Wine/);
 assert.deepEqual(m.platforms,['Windows']);assert.match(m.free_tier_limits,/不等于有 Android 原生 MusicBee/);
 assert.match(a.free_tier_limits,/不是当前稳定版/);
 assert.equal(s.license,'GPL-3.0');assert.equal(s.prices[1].price,'7');assert.match(s.free_tier_limits,/不能把所有官方预编译安装包描述成免费/);
 assert.match(u.license,/BSD-2-Clause/);assert.match(u.free_tier_limits,/CD 播放不等于抓轨/);
 assert.equal(d.prices[2].currency,'CNY');assert.equal(d.prices[2].price,'58');assert.equal(d.prices[3].currency,'JPY');assert.match(d.free_tier_limits,/Mac 与 iPhone 许可分开/);
});
test('music player details remain public and bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}if(p.latest_release_date_note)assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note,/[\u4e00-\u9fff]/);}
});
test('Doppler music and secrets manager remain distinct in search',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const secret=read('categories/application-secrets-management.json').products.find(x=>x.name==='Doppler');assert(secret);assert.notEqual(secret.id,d.id);
 const idx=prepareSearchIndex([...c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Local music players and library management',summary_en:en[p.summary]})),{...secret,category_name:'应用密钥管理',category_name_en:'Application secrets management'}]);
 for(const p of c.products)assert(searchCatalog(idx,p.name).some(x=>x.id===p.id));
 for(const id of [secret.id,d.id])assert(searchCatalog(idx,'Doppler').some(x=>x.id===id));
});
