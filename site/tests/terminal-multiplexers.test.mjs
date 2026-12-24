import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/terminal-multiplexers.json'),en=read('site/src/i18n/terminal-multiplexers-en.json');
const [t,z,s,b]=c.products;
test('session tools distinguish detach, reboot, hosted access and backend support',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['tmux','zellij','gnu-screen','byobu']);
 for(const p of c.products){assert.equal(p.open_source,true);assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=4)}
 assert.match(t.free_tier_limits,/3.8 已有浮动及模式窗格/);assert.match(t.free_tier_limits,/第三方 tmux-resurrect/);assert.equal(t.features.reboot.value,'partial');
 assert.match(z.free_tier_limits,/Windows 0.44.0 起/);assert.match(z.free_tier_limits,/默认等待 Enter，不等于恢复原进程内存/);assert.match(z.price_summary,/闭测含免费层/);assert.equal(z.features.web.value,'yes');
 assert.equal(s.github_url,null);assert.equal(s.github_stars,null);assert.equal(s.latest_release,'5.0.4');assert.match(s.license,/GPL-3.0-or-later/);
 assert.match(b.free_tier_limits,/不是另一套独立复用引擎/);assert.match(b.free_tier_limits,/原生手机 app 另收费/);assert.equal(b.features.web.value,'partial');
});
test('session data stays bilingual in descriptions and price rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('multiplexer names remain independently searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Terminal multiplexers and sessions',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0]?.id,p.id);
});
