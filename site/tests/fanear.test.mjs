import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const c=JSON.parse(fs.readFileSync(new URL('../../categories/ai-memory.json',import.meta.url)));
const read=id=>JSON.parse(fs.readFileSync(new URL(`../src/i18n/${id}.json`,import.meta.url)));
const en={...read('content-en'),...read('public-content-en')};
test('FanEar separates one-time purchase from optional provider charges and cloud data paths',()=>{
 const p=c.products.find(p=>p.id==='fanear');
 assert(p); assert.equal(p.open_source,false); assert.equal(p.github_url,null);
 assert.match(p.price_summary,/中国区 App Store 一次性 ¥1/);
 assert.match(p.price_summary,/打赏不解锁功能.*本机转写无服务费.*服务商另行计费/);
 assert.match(p.features.continuous_audio.note,/设置开启 iPhone 录音.*手腕录音需要配对 Apple Watch/);
 assert(en[p.features.continuous_audio.note]);
 assert.match(p.free_tier_limits,/iOS 17\+/);assert.match(p.free_tier_limits,/watchOS 10\+/);assert.match(p.free_tier_limits,/默认 iCloud/);
 assert.match(p.free_tier_limits,/云转写发录音/);assert.match(p.free_tier_limits,/单独删除/);
 assert.equal(p.features.local_pipeline.value,'partial');assert.equal(p.features.speaker_labels.value,'partial');
 assert(p.sources.includes('https://fanear.fandao.dev/privacy/'));
 for(const k of ['name','license','pricing_model','summary','price_summary','free_tier_limits'])assert(en[p[k]],k);
});
