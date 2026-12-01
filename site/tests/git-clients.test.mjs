import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const read = path => JSON.parse(fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8'));
const category = read('categories/git-clients.json');

test('Git client products preserve price, platform and workflow boundaries', () => {
  const [desktop, fork, cola] = category.products;
  assert.deepEqual(category.products.map(product => product.id), ['github-desktop', 'fork-git-client', 'git-cola']);
  assert.deepEqual(desktop.platforms, ['Windows', 'macOS']);
  assert.equal(desktop.license, 'MIT');
  assert.equal(desktop.features.interactive_rebase.value, 'partial');
  assert.match(desktop.features.pull_request_workflow.note, /默认浏览器.*提交/);
  assert.equal(fork.open_source, false);
  assert.equal(fork.prices[0].price, '59.99');
  assert.equal(fork.prices[0].period, 'lifetime');
  assert.match(fork.free_tier_limits, /免费试用.*长期使用需买许可证.*三台/);
  assert.equal(fork.features.merge_conflict_resolution.value, 'yes');
  assert.equal(cola.license, 'GPL-2.0');
  assert.ok(cola.platforms.includes('Linux'));
  assert.equal(cola.features.interactive_rebase.value, 'yes');
  assert.equal(cola.features.merge_conflict_resolution.value, 'partial');
  assert.match(cola.features.merge_conflict_resolution.note, /git mergetool/);
  assert.equal(cola.features.pull_request_workflow.value, 'unknown');
  for (const product of category.products) {
    assert.deepEqual(Object.keys(product.features), category.features.map(feature => feature.key));
    assert.ok(product.sources.length >= 4);
    assert.equal(product.github_stars, null);
  }
});

test('Git client data has English translations for all public Chinese copy', () => {
  const en = { ...read('site/src/i18n/content-en.json'), ...read('site/src/i18n/public-content-en.json') };
  const strings = value => typeof value === 'string'
    ? [value]
    : value && typeof value === 'object' ? Object.values(value).flatMap(strings) : [];
  const { category_name_zh, ...translatable } = category;
  for (const label of strings(translatable).filter(value => /[\u4e00-\u9fff]/.test(value))) assert.ok(en[label], label);
});
