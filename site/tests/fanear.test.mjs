import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { prepareSearchIndex, searchCatalog } from '../src/lib/search.mjs';
const c=JSON.parse(fs.readFileSync(new URL('../../categories/ai-memory.json',import.meta.url)));
const read=id=>JSON.parse(fs.readFileSync(new URL(`../src/i18n/${id}.json`,import.meta.url)));
const en={...read('content-en'),...read('public-content-en'),...read('ai-memory-en')};
test('FanEar separates one-time purchase from optional provider charges and cloud data paths',()=>{
 const p=c.products.find(p=>p.id==='fanear');
 assert(p); assert.equal(p.open_source,false); assert.equal(p.github_url,null);
 assert.match(p.price_summary,/中国区 App Store 显示一次性 ¥1/);
 assert.match(p.price_summary,/打赏不解锁功能.*本机转写无服务费.*服务商另行计费/);
 assert.match(p.features.continuous_audio.note,/设置开启 iPhone 录音.*手腕录音需要配对 Apple Watch/);
 assert(en[p.features.continuous_audio.note]);
 assert.match(p.free_tier_limits,/iOS 17\+/);assert.match(p.free_tier_limits,/watchOS 10\+/);assert.match(p.free_tier_limits,/自己的 iCloud/); assert.match(p.free_tier_limits,/使用统计与闪退回传默认开启，可关闭/);
 assert.match(p.free_tier_limits,/云转写发录音/);assert.match(p.free_tier_limits,/单独删除/);
 assert.equal(p.features.local_pipeline.value,'partial');assert.equal(p.features.speaker_labels.value,'partial');
 assert(p.sources.includes('https://fanear.fandao.dev/privacy/'));
 for(const k of ['name','license','pricing_model','summary','price_summary','free_tier_limits'])assert(en[p[k]],k);
});

test('Xiaoer retains the FanEar ID and is searchable by current and former names', () => {
 const p = c.products.find(p => p.id === 'fanear');
 assert.equal(p.latest_release, '3.0.1');
 assert.match(en[p.features.agent_integration.note], /in the foreground and actively recording/);
 const index = prepareSearchIndex(c.products.map(p => ({ ...p, href: '/p/ai-memory/' + p.id + '/', name_en: en[p.name] || p.name })));
 for (const name of ['小耳', '饭耳', 'FanEar', 'Xiaoer']) assert.equal(searchCatalog(index, name)[0]?.href, '/p/ai-memory/fanear/');
});
