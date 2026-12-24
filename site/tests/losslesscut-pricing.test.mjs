import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const p=read('categories/video-editors.json').products.find(x=>x.id==='losslesscut');
const mio=read('categories/note-taking.json').products.find(x=>x.name==='妙言'||x.id==='miaoyan');
const en=read('site/src/i18n/video-editors-en.json');
test('LosslessCut separates identical core free GitHub build from optional regional storefront purchases',()=>{
 assert.equal(p.open_source,true);
 assert.equal(p.license,'GPL-2.0-only');
 assert.equal(p.verified_at,'2026-12-24');
 assert.equal(p.pricing_model,'开源免费版 / 商店买断');
 assert.deepEqual(p.prices.map(r=>[r.price,r.currency,r.period]),[['免费',null,null],['18.99','USD','once'],['128','CNY','once'],['未知',null,null]]);
 assert.match(p.free_tier_limits,/不支持 VOB.*未代码签名/);
 assert.match(p.free_tier_limits,/本机处理.*新闻和更新.*第三方请求/);
 assert.match(p.free_tier_limits,/关键帧.*不保证逐帧精确/);
 for(const s of [p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note])]){assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);}
});
test('Free source / optional store purchase is not formatted as a paid minimum in either language',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay,formatHeroPrice}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 for(const s of [p.price_summary,p.free_tier_limits,...p.prices.flatMap(x=>[x.plan,x.note])])assert.equal(cleanPublicText(s),s);
 assert(mio);
 for(const locale of ['zh','en']){
  const expected=locale==='zh'?'开源免费版 / 商店买断':'Free open-source edition / one-time store purchase';
  for(const product of [p,mio]){
   const d=formatPriceDisplay(product,locale);
   assert.equal(d.cell,expected);assert.equal(d.tableCell,expected);
   assert.equal(formatHeroPrice(product,locale),expected);
   assert(d.rows.some(x=>x.isFree));assert(d.rows.some(x=>x.isPaid));
  }
  const d=formatPriceDisplay(p,locale);
  assert.equal(d.rows[1].amount,'$18.99');assert.equal(d.rows[2].amount,'¥128');
  assert.equal(d.rows[3].isPaid,false);
  if(locale==='en'){ assert.equal(d.summary,en[p.price_summary]);for(const r of d.rows)assert.doesNotMatch(r.plan+r.note,/[\u4e00-\u9fff]/); }
 }
});
