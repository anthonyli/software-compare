import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepareSearchIndex, searchCatalog } from '../src/lib/search.mjs';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const slug = 'app-store-account-tools';
const catalog = JSON.parse(read(`../../categories/${slug}.json`));
const translations = JSON.parse(read(`../src/i18n/${slug}-en.json`));
const config = read('../src/config.ts');
const [store, asspp, cli] = catalog.products;

test('compares system sign-in, GUI account profiles, storefront browsing and package download independently', () => {
  assert.deepEqual(catalog.products.map(p => p.id), ['storeswitch', 'asspp', 'ipatool']);
  assert.deepEqual([store, asspp, cli].map(p => p.features.system_switch.value), ['yes','no','no']);
  assert.deepEqual([store, asspp, cli].map(p => p.features.saved_accounts.value), ['yes','yes','no']);
  assert.deepEqual([store, asspp, cli].map(p => p.features.package_download.value), ['no','yes','yes']);
  assert.equal(asspp.archived, true);
  assert.match(asspp.free_tier_limits, /归档.*主力 Apple ID/);
  assert.match(store.free_tier_limits, /未获 Apple 公证/);
  assert.match(store.summary, /不影响 iCloud/);
  for (const p of catalog.products) {
    assert.deepEqual(Object.keys(p.features), catalog.features.map(f => f.key));
    for (const s of [p.summary, p.price_summary, p.free_tier_limits, ...Object.values(p.features).map(f => f.note)]) {
      assert.notEqual(translations[s], undefined, `${p.id}: ${s}`);
    }
  }
});

test('lists the category under system tools and finds each product name in the search index', () => {
  assert.match(config, /id: "system"[^}]+"app-store-account-tools"/);
  assert.ok(translations[catalog.notes]);
  const search = prepareSearchIndex(catalog.products.map(p => ({ ...p, category_name: catalog.category_name_zh, category_name_en: 'App Store account tools' })));
  for (const p of catalog.products) assert.equal(searchCatalog(search, p.name)[0]?.id, p.id);
  assert.equal(searchCatalog(search, '切换 Apple ID')[0]?.id, 'storeswitch');
});

test('shows Apple’s iPhone and iPad account-switching steps separately from Mac and regional browsing', () => {
  const page = read('../src/pages/c/[slug].astro');
  assert.match(page, /category\.slug === "app-store-account-tools" && category\.notes && \([\s\S]*?data-app-store-account-notes[\s\S]*?<T zh=\{category\.notes\} en=\{tr\(category\.notes\)\}[\s\S]*?https:\/\/support\.apple\.com\/zh-cn\/117294/);
  assert.match(catalog.notes, /iPhone／iPad.*媒体与购买项目.*不用退出 iCloud.*不用迁移购买项目.*StoreSwitch 只支持 Mac.*不代表能下载/);
  assert.match(translations[catalog.notes], /iPhone or iPad.*Media & Purchases.*sign out of iCloud or migrate purchases.*StoreSwitch is Mac-only.*Browsing another storefront does not change your system sign-in/);
});
