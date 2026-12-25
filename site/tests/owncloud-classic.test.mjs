import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const owncloud = read('../../categories/file-sync.json').products.find((product) => product.id === 'owncloud');
const en = {...read('../src/i18n/public-content-en.json'), ...read('../src/i18n/cloud-file-sync-en.json')};

test('ownCloud distinguishes the Classic 10 deadline from the active Docker-only Classic line', () => {
  assert.equal(owncloud.github_url, 'https://github.com/owncloud/core');
  assert.equal(owncloud.maintenance_status, '活跃');
  assert.equal(owncloud.features.self_host.value, 'yes');
  assert.match(owncloud.summary, /Classic 10.*2026 年 12 月 31 日.*仍在维护的 Classic 11.*Docker/);
  assert.match(owncloud.free_tier_limits, /Infinite Scale.*不包括日历和通讯录/);
  assert.match(en[owncloud.summary], /December 31, 2026.*Classic 11.*Docker/);
  assert.match(en[owncloud.features.self_host.note], /server deployment.*client platform/);
});

test('Classic Desktop 6 remains separate from oCIS Desktop 7 and GitHub latest patch lane',()=>{
 const c=read('../../categories/file-sync.json'),oci=c.products.find(p=>p.id==='owncloud-infinite-scale');
 assert.equal(owncloud.release_source,'catalog');assert.equal(owncloud.latest_release,'11.1.0');assert.match(owncloud.free_tier_limits,/Desktop 6 系列支持 Classic 10\/11/);assert(!owncloud.sources.includes('https://doc.owncloud.com/desktop/7.1/using.html'));assert(owncloud.sources.includes('https://doc.owncloud.com/desktop/6.0/using.html'));
 assert.equal(oci.license.startsWith('Apache-2.0'),true);assert.equal(oci.latest_release,'v9.0.0');assert.match(oci.free_tier_limits,/9.0 移除 posixfs 和 owncloudsql/);assert.match(oci.free_tier_limits,/不等于普通 POSIX 文件系统不支持/);assert.match(oci.free_tier_limits,/不等于客户端端到端加密/);assert.match(oci.free_tier_limits,/1.1.0/);assert.equal(oci.features.e2e_encrypt.value,'unknown');assert.equal(oci.features.block_level.value,'unknown');assert.match(oci.features.conflict.note,/不再支持上传/);
 for(const p of [owncloud,oci]){assert.equal(c.products.filter(x=>x.id===p.id).length,1);for(const v of [p.summary,p.license,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.map(x=>x.note)]){assert.equal(typeof en[v],'string',v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/,v)}}
});
