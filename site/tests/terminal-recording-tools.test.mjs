import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/terminal-recording-tools.json'),en=json('site/src/i18n/terminal-recording-tools-en.json'),logo=json('site/src/lib/product-logo-sources.json');
test('Terminal demo tools distinguish event playback, rerun and pixels, old versions and secrets',()=>{
 const [a,v,t,r,s]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['asciinema','charm-vhs','terminalizer','t-rec','termtosvg']);
 assert.equal(a.features.scripted_replay.value,'no');assert.equal(a.features.gif_export.value,'partial');assert.match(a.free_tier_limits,/--capture-input.*未回显的密码/);assert.match(a.free_tier_limits,/7 天后删除/);
 assert.equal(v.features.scripted_replay.value,'yes');assert.equal(v.features.video_export.value,'yes');assert.match(v.free_tier_limits,/不再依赖 ttyd 或 Chrome，仍需 FFmpeg/);assert.match(v.free_tier_limits,/真实运行命令/);
 assert.equal(t.features.web_player.value,'no');assert.equal(t.features.online_sharing.value,'unknown');assert.match(t.free_tier_limits,/generate 命令源码明确尚未实现/);assert.match(t.free_tier_limits,/不受支持的运行时/);
 assert.equal(r.features.editable_events.value,'no');assert.match(r.free_tier_limits,/Windows 支持来自 0.9.0 预览/);assert.match(r.free_tier_limits,/Linux X11/);
 assert.equal(s.archived,true);assert.equal(s.features.svg_export.value,'yes');assert.match(s.free_tier_limits,/2020-06-16 已归档/);
 for(const x of cat.products){assert.equal(x.pricing_model,'完全免费');assert.equal(x.prices[0].price,'免费');assert.equal(logo[x.id],undefined);assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"terminal-multiplexers", "terminal-recording-tools", "shell-history-tools"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-terminal-recording-notes/);
});
