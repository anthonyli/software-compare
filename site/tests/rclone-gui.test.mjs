import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const r=read('categories/file-sync.json').products.find(p=>p.id==='rclone');
const r2=read('categories/object-storage.json').products.find(p=>p.id==='cloudflare-r2');
const en=read('site/src/i18n/object-storage-en.json');
test('rclone 1.76 includes an authenticated local Web GUI without promising a native real-time sync client',()=>{
 assert.equal(r.latest_release,'1.76.0');assert.equal(r.license,'MIT');assert.equal(r.pricing_model,'完全免费');
 assert.match(r.free_tier_limits,/自 1.74 起.*1.76.0 内嵌官方 Web GUI/);
 assert.match(r.free_tier_limits,/分别监听本机端口并启用鉴权/);
 assert.match(r.free_tier_limits,/不是原生独立桌面客户端.*默认不是持续即时双向同步/);
 assert.match(r.free_tier_limits,/删除传播.*验证备份/);
 assert.doesNotMatch(r.free_tier_limits,/无官方 GUI/);
 assert.equal(r.features.realtime.value,'partial');
 assert(r.sources.includes('https://github.com/rclone/rclone/blob/v1.76.0/cmd/gui/gui.go'));
 assert(r.sources.includes('https://rclone.org/commands/rclone_gui/'));
});
test('R2 workflow does not equate a free client with free cloud usage or full S3 compatibility',()=>{
 const src='https://developers.cloudflare.com/r2/examples/rclone/';
 assert(r.sources.includes(src));assert(r2.sources.includes(src));
 assert.equal(r2.features.s3_compat.value,'partial');
 assert.match(r2.features.s3_compat.note,/获授权的 R2 凭据.*免费客户端不免除 R2 存储和请求费用/);
 assert.match(r.free_tier_limits,/存储和请求费用独立计量/);
 assert.equal(r2.prices[0].price,'0.015');
 assert.match(r2.features.request_fees.note,/4\.50.*0\.36/);
});
test('cross-category rclone and R2 public text is clean and bilingual',async()=>{
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText,formatPriceDisplay}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 for(const s of [r.summary,r.price_summary,r.free_tier_limits,r.features.realtime.note,r2.features.s3_compat.note]){
  assert.equal(cleanPublicText(s),s);
  assert(en[s],s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/);
 }
 assert.equal(formatPriceDisplay(r,'en').summary,en[r.price_summary]);
});
