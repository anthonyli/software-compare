import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { prepareSearchIndex, searchCatalog } from '../src/lib/search.mjs';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const slug = 'app-store-account-tools';
const catalog = JSON.parse(read(`../../categories/${slug}.json`));
const translations = JSON.parse(read(`../src/i18n/${slug}-en.json`));
const config = read('../src/config.ts');
const byId = Object.fromEntries(catalog.products.map(p => [p.id, p]));
const { storeswitch: store, asspp, ipatool: cli } = byId;

test('compares system sign-in, GUI account profiles, storefront browsing and package download independently', () => {
  assert.equal(Object.keys(byId).length, catalog.products.length);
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

test('separates iPhone clients, the archived upstream, and unverified downloads', () => {
  for (const id of ['appstorm', 'asspp-xuniv', 'dlipa', 'ipadown', 'nvd-apple-id-download']) {
    const p = byId[id];
    assert.ok(p.platforms.includes('iOS'));
    assert.equal(p.features.iphone_gui.value, 'yes');
    assert.equal(p.features.system_switch.value, 'no');
    assert.equal(p.features.saved_accounts.value, 'yes');
    assert.ok(p.sources.includes(p.official_url + '/releases/tag/' + p.latest_release));
  }
  assert.equal(cli.features.iphone_gui.value, 'no');
  assert.equal(store.features.iphone_gui.value, 'no');
  assert.notEqual(asspp.github_url, byId['asspp-xuniv'].github_url);
  assert.equal(byId['asspp-xuniv'].archived, false);
  assert.equal(byId.dlipa.open_source, false);
  assert.equal(byId.ipadown.features.package_download.value, 'partial');
  assert.equal(byId.ipadown.features.older_versions.value, 'unknown');
  assert.equal(byId.appstorm.features.older_versions.value, 'yes');
  assert.ok(byId.appstorm.sources.includes('https://github.com/tirls/AppStorm/pull/1'));
  const index = prepareSearchIndex(catalog.products);
  assert.equal(searchCatalog(index, 'AppStorm')[0]?.id, 'appstorm');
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

test('NVDAppleIDDownload distinguishes component licenses and partial source availability from free pricing', () => {
  const p = byId['nvd-apple-id-download'];
  assert.equal(p.open_source, false);
  assert.equal(p.source_availability, 'partial');
  assert.equal(p.pricing_model, '完全免费');
  assert.match(p.license, /MIT（原 Asspp）.*GPL-3\.0（签名模块）.*GPL-2\.0-or-later（iPadn 登录与商店核心）.*SAPRuntime.*完整授权尚未确认/);
  assert.match(translations[p.license], /MIT \(original Asspp\).*GPL-3\.0 \(signing module\).*GPL-2\.0-or-later \(iPadn sign-in and store core\).*SAPRuntime.*unconfirmed/);
  assert.match(translations[p.price_summary], /tool is free.*Some code is open source.*not established/);
  assert.ok(p.sources.includes('https://github.com/nvd29u1/NVDAppleIDDownload/blob/v3.0.7/LICENSES.md'));
  assert.match(p.free_tier_limits, /妥善保管个人签名证书/);
});


test('Japanese alternative iPhone marketplaces do not switch the Apple account', () => {
  const guide = read('../src/components/AppStoreAccountGuide.astro');
  assert.match(guide, /data-japan-marketplace-note[\s\S]*?不切换系统 App Store 登录.*日区 Apple 账户、实际位于日本.*iPhone（iOS 26\.2/);
  assert.match(guide, /do not switch the system App Store sign-in.*Japanese Apple Account region, physical presence in Japan.*iPhone running iOS 26\.2/);
  assert.match(guide, /https:\/\/support\.apple\.com\/ja-jp\/118110/);
  assert.match(guide, /https:\/\/developer\.apple\.com\/documentation\/marketplacekit\/participating-in-alternative-distribution-for-specific-regions\//);
});
