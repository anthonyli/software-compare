import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const c=JSON.parse(fs.readFileSync(new URL('../../categories/remote-desktop.json',import.meta.url),'utf8'));
const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/content-en.json',import.meta.url),'utf8'));
const publicEn=JSON.parse(fs.readFileSync(new URL('../src/i18n/public-content-en.json',import.meta.url),'utf8'));
const p=c.products.find(p=>p.id==='uu-remote');
test('UU Remote is a sourced and translated complete comparison row',()=>{
 assert.equal(c.products.filter(p=>p.id==='uu-remote').length,1);
 assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());
 assert.equal(p.collected_at,'2026-11-30'); assert.equal(c.collected_at,'2026-11-12');
 assert.equal(p.open_source,false);assert.equal(p.github_url,null);
 assert(p.sources.includes('https://yc.uu.163.com/contact/20240402/40294_1146067.html'));
 const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
 for(const s of strings(p).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(publicEn[s]||en[s],s);
});
test('UU Remote distinguishes free marketing, WOL conditions and unverified server capabilities',()=>{
 assert.equal(p.features.free_for_commercial.value,'unknown');
 assert.equal(p.features.self_host.value,'unknown');
 assert.equal(p.features.session_recording.value,'unknown');
 assert.equal(p.features.wake_on_lan.value,'partial');
 assert.match(p.features.e2e_encryption.note,/未审计/);
});

test('UU monthly prices are scoped to auto-renewing mainland China iOS plans',()=>{
 assert.equal(p.pricing_model,'免费增值');
 assert.equal(p.prices[0].price,'免费');
 assert.deepEqual(p.prices.slice(1,3).map(({plan,price,currency,period})=>[plan,price,currency,period]),[
  ['VIP（中国大陆 iOS，自动续费）','24','CNY','月'],
  ['SVIP（中国大陆 iOS，自动续费）','88','CNY','月'],
 ]);
 assert.deepEqual(p.prices.slice(3).map(({price,currency,period})=>[price,currency,period]),[
  ['30','CNY',null],['30','CNY','月'],['98','CNY','月'],['238','CNY','年'],['638','CNY','年'],
 ]);
 assert.match(publicEn[p.price_summary], /auto-renewing.*24.*88.*CNY 30 SVIP 7-day travel pack/);
 assert(p.sources.includes('https://apps.apple.com/cn/app/uu%E8%BF%9C%E7%A8%8B-%E6%B5%81%E7%95%85%E5%8F%AF%E9%9D%A0-%E5%B0%B1%E6%98%AF%E5%A5%BD%E7%94%A8/id1642306791?platform=watch'));
 assert.match(p.price_summary,/其他渠道价格、内购资格及跨设备权益未核实/);
 assert(p.sources.includes('https://apps.apple.com/cn/app/id1642306791'));
});
