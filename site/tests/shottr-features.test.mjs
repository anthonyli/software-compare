import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const p=JSON.parse(fs.readFileSync(new URL('../../categories/screenshot-tools.json',import.meta.url),'utf8')).products.find(p=>p.id==='shottr');
test('Shottr window capture and floating pins have explicit official evidence',()=>{
 for(const key of ['window_capture','pin_to_screen']) assert.deepEqual(p.features[key],{value:'yes'});
 assert(p.sources.includes('https://shottr.cc'));

 assert.deepEqual(p.platforms,['macOS']); assert.equal(p.latest_release,'1.10.0');
 assert.match(p.free_tier_limits,/商业使用需购买授权/);
});

test('Shottr delayed capture and screenshot color picking have official evidence',()=>{
 for(const key of ['delay_timer','color_picker']) assert.deepEqual(p.features[key],{value:'yes'});
 assert(p.sources.includes('https://shottr.cc/kb/urlschemes'));
 assert(p.sources.includes('https://shottr.cc/kb/faq'));
});

test('Shottr gives the current macOS requirement and separates public Cloud links from direct S3',()=>{
 assert.match(p.price_summary,/macOS Monterey 12.*Shottr 1\.9\.1/);
 assert.doesNotMatch(p.price_summary,/Catalina/);
 assert.equal(p.features.cloud_share.value,'yes');
 assert.match(p.features.cloud_share.note,/上传令牌.*公开链接.*敏感内容.*S3.*不经过 Shottr 服务器/);
 for(const link of ['https://shottr.cc/kb/upload','https://shottr.cc/kb/s3','https://shottr.cc/kb/privacy']) assert(p.sources.includes(link));
});
