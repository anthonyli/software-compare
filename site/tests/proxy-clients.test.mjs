import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../../',import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const c=read('categories/proxy-clients.json'), tr=read('site/src/i18n/content-en.json');
test('proxy clients remain separate from VPN services with sourced boundaries',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['clash-verge-rev','clash-party','flclash','v2rayn','stash-mac']);
 assert.match(c.notes,/ClashX.*404/);
 for(const p of c.products){if(p.id==='stash-mac')assert.equal(p.license,'Proprietary');else assert.equal(p.license,'GPL-3.0');assert(p.sources.length>=3);assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());assert.match(p.price_summary,p.id==='stash-mac'?/线路另备/:/不包含网络接入/);}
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
