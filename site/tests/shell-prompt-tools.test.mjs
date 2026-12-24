import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/shell-prompt-tools.json'),en=read('site/src/i18n/shell-prompt-tools-en.json');
const [s,o,p,h]=c.products;
test('prompt themes retain shell, configuration and external execution boundaries',()=>{
 assert.deepEqual(c.products.map(x=>x.id),['starship','oh-my-posh','powerlevel10k','spaceship-prompt']);
 for(const x of c.products){assert.equal(x.open_source,true);assert.deepEqual(Object.keys(x.features),c.features.map(f=>f.key));assert(x.sources.length>=4);assert.equal(x.pricing_model,'完全免费')}
 assert.equal(s.license,'ISC');assert.match(s.free_tier_limits,/Bash 需额外 Ble.sh 或 Flyline/);assert.match(s.free_tier_limits,/不提供模型额度或 API/);
 assert.match(o.free_tier_limits,/使用主题名或远程 URL 时需要网络下载配置/);assert.match(o.free_tier_limits,/配置不离开设备/);assert.equal(o.features.agent.value,'yes');
 assert.equal(p.features.shells.value,'no');assert.equal(p.maintenance_status,'低频维护');assert.match(p.free_tier_limits,/支持十分有限/);
 assert.match(h.free_tier_limits,/与域名注册服务 Spaceship 无关/);assert.match(h.free_tier_limits,/通过独立 direnv/);assert.equal(h.features.shells.value,'no');
});
test('prompt data stays bilingual in descriptions and price rows',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 assert.equal(cleanPublicText(c.notes),c.notes);assert(en[c.notes]);
 for(const p of c.products){for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)]){assert.equal(cleanPublicText(x),x);assert(en[x],x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/);}assert(en[p.latest_release_date_note]);const display=formatPriceDisplay(p,'en');assert.equal(display.summary,en[p.price_summary]);for(const row of display.rows)assert.doesNotMatch(row.plan+row.note+row.price,/[\u4e00-\u9fff]/);}
});
test('prompt names remain independently searchable',async()=>{
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:'Shell prompt themes',summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0]?.id,p.id);
});
