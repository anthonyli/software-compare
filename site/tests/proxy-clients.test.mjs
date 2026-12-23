import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../../',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const c=read('categories/proxy-clients.json'), tr={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/proxy-clients-en.json')};
test('proxy clients remain separate from VPN services with sourced boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['clash-verge-rev','clash-party','flclash','v2rayn','stash-mac','hiddify-app']);
 assert.match(c.notes,/ClashX.*404/);
 for(const p of c.products){if(p.id==='stash-mac')assert.equal(p.license,'Proprietary');else if(p.id==='hiddify-app')assert.match(p.license,/GPL v3 附加限制/);else assert.equal(p.license,'GPL-3.0');assert(p.sources.length>=3);assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());assert.match(p.price_summary,p.id==='stash-mac'?/线路另备/:p.id==='hiddify-app'?/不包含保证可用的网络接入套餐/:/不包含网络接入/);}
 const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
 for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(tr[s],s);
});

test('v2rayN distinguishes documented routing and conditional TUN from unverified sync',()=>{
 const v=c.products.find(p=>p.id==='v2rayn');
 assert.equal(v.features.rule_routing.value,'yes');
 assert.equal(v.features.tun.value,'partial');
 assert.equal(v.features.config_sync.value,'unknown');
 assert.match(v.features.tun.note,/Xray.*gvisor/);
 assert.match(v.features.tun.note,/sing-box/);
 assert.match(v.features.config_sync.note,/本地.*ZIP/);
 assert(v.sources.includes('https://github.com/2dust/v2rayN/wiki/Description-of-some-ui'));
});

test('FlClash distinguishes client, backup and official Apple Silicon build',()=>{
 const f=c.products.find(p=>p.id==='flclash');
 assert.deepEqual(f.platforms,['Android','Windows','macOS','Linux']);
 assert.match(f.summary,/Concord/);
 assert.match(f.features.config_sync.note,/WebDAV.*未确认自动实时同步/);
 assert.match(f.features.apple_silicon.note,/ARM64.*Intel/);
 assert(f.sources.some(url=>url.endsWith('/releases/tag/v0.9.6')));
});

test('Hiddify explicit noncommercial restrictions override an automated GPL badge',()=>{
 const p=c.products.find(p=>p.id==='hiddify-app');assert(p);
 assert.equal(p.open_source,false);assert.equal(p.latest_release,'v5.9.15');
 assert.match(p.license,/源码可见，商用受限/);
 assert.match(p.free_tier_limits,/商用需书面同意.*派生发布流程.*署名.*名称及界面限制/);
 assert.match(p.free_tier_limits,/免费配置.*无可用性保证.*不可信配置.*敏感数据/);
 assert.match(p.free_tier_limits,/匿名统计默认关闭/);
 assert.equal(p.features.config_sync.value,'partial');
 assert.match(p.features.config_sync.note,/不等于自动云同步/);
 assert.match(p.features.apple_silicon.note,/macOS 12\+.*Intel 和 Apple Silicon.*不把可下载等同于已公证/);
 const source=fs.readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
 const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
 const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
 const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const raw of [p.license,p.pricing_model,p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]){const key=clean(raw);assert(key);assert(tr[key],key);assert.doesNotMatch(tr[key],/[\u4e00-\u9fff]/);}
});
