import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const owncloud = read('../../categories/file-sync.json').products.find((product) => product.id === 'owncloud');
const en = read('../src/i18n/public-content-en.json');

test('ownCloud distinguishes the Classic 10 deadline from the active Docker-only Classic line', () => {
  assert.equal(owncloud.github_url, 'https://github.com/owncloud/core');
  assert.equal(owncloud.maintenance_status, '活跃');
  assert.equal(owncloud.features.self_host.value, 'yes');
  assert.match(owncloud.summary, /Classic 10.*2026 年 12 月 31 日.*仍在维护的 Classic 11.*Docker/);
  assert.match(owncloud.free_tier_limits, /Infinite Scale.*不包括日历和通讯录/);
  assert.match(en[owncloud.summary], /December 31, 2026.*Classic 11.*Docker/);
  assert.match(en[owncloud.features.self_host.note], /server deployment.*client platform/);
});
