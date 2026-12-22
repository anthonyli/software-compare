import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';

const c = JSON.parse(fs.readFileSync(new URL('../../categories/screenshot-tools.json', import.meta.url), 'utf8'));
const en = JSON.parse(fs.readFileSync(new URL('../src/i18n/screenshot-tools-en.json', import.meta.url), 'utf8'));

test('macOS Screenshot distinguishes panel features from separate utilities', () => {
 const p = c.products.find(product => product.id === 'macos-screenshot');
 assert(p);
 assert.deepEqual(p.platforms,['macOS']);
 assert.equal(p.open_source,false);
 assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));
 for(const key of ['region_capture','window_capture','delay_timer','annotation']) assert.equal(p.features[key].value,'yes');
 for(const key of ['scrolling_capture','ocr','pin_to_screen','color_picker','cloud_share']) assert.equal(p.features[key].value,'no');
 assert.equal(p.features.history.value,'unknown');
 assert.match(p.features.ocr.note,/单独.*预览/);
 assert.match(p.features.pin_to_screen.note,/不是常驻贴图/);
 assert.match(p.features.cloud_share.note,/系统分享.*不托管/);
 for(const raw of [p.price_summary,p.free_tier_limits,p.summary,...Object.values(p.features).map(f=>f.note).filter(Boolean)]) assert(en[raw],raw);
});

test('macOS Screenshot share-copy tip distinguishes local images from PDF redaction', () => {
 const p = c.products.find(product => product.id === 'macos-screenshot');
 const zh = p.free_tier_limits, english = en[zh];
 assert.match(zh, /测试窗口.*⇧⌘4.*重新打开实际要发的副本/);
 assert.match(zh, /PDF 的覆盖和裁剪不等于删除正文/);
 assert.match(english, /test window.*Shift–Command–4.*reopen the exact copy/);
 assert.match(english, /Covering or cropping a PDF does not redact its underlying text/);
 assert(p.sources.includes('https://helpx.adobe.com/acrobat/desktop/protect-documents/redact-pdfs/redacting-sanitizing.html'));
});
