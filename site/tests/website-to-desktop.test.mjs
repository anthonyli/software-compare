import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const data = JSON.parse(read('categories/website-to-desktop.json'));
const en = {...JSON.parse(read('site/src/i18n/content-en.json')), ...JSON.parse(read('site/src/i18n/public-content-en.json'))};
const keys = ['webwrap_visual_creation', 'webwrap_cli_creation', 'webwrap_custom_url', 'webwrap_appearance', 'webwrap_standalone_installer', 'webwrap_transfer'];

test('website wrappers distinguish local app windows from distributable installers and signing', () => {
  assert.equal(data.category_slug, 'website-to-desktop');
  assert.match(data.notes, /独立窗口、可分享的配置与可分发安装包是三件事.*不等于网页离线存档/);
  assert.deepEqual(data.features.map(({ key }) => key), keys);
  assert.deepEqual(data.products.map(({ id }) => id), ['pake-cli', 'pake-app', 'webcatalog-desktop', 'unite-pro', 'pwabuilder', 'safari-add-to-dock', 'chrome-install-page-as-app', 'edge-install-site-as-app', 'firefox-web-apps', 'linux-mint-webapp-manager']);
  assert.deepEqual(data.products.map(p => keys.map(k => p.features[k].value)), [
    ['no','yes','yes','yes','yes','yes'],
    ['yes','no','yes','yes','partial','yes'],
    ['yes','unknown','paid','partial','unknown','partial'],
    ['yes','unknown','yes','yes','no','paid'],
    ['yes','unknown','partial','partial','partial','unknown'],
    ['yes','unknown','yes','yes','no','unknown'],
    ['yes','unknown','yes','unknown','no','unknown'],
    ['yes','unknown','yes','unknown','no','partial'],
    ['yes','unknown','yes','partial','no','unknown'],
    ['yes','unknown','yes','yes','no','unknown'],
  ]);
  for (const p of data.products) {
    assert.deepEqual(Object.keys(p.features), keys);
    if (p.id !== 'chrome-install-page-as-app') assert(p.sources.length >= 4);
  }
  const [cli, app, webcatalog, unite] = data.products;
  assert.match(cli.features.webwrap_standalone_installer.note, /DMG.*MSI.*GPL 例外.*签名和公证需要另核/);
  assert.match(app.features.webwrap_standalone_installer.note, /Mac.*导出 DMG.*首次打开.*未核实签名、公证或 Windows\/Linux/);
  assert.match(en[app.features.webwrap_transfer.note], /[.]pake.*settings file.*not a standalone installer/);
  assert(app.sources.includes('https://pake.run/docs/app/manage'));
  assert.match(app.features.webwrap_transfer.note, /不含 Cookie、登录、许可或本机路径.*消耗应用额度/);
  assert.match(webcatalog.features.webwrap_standalone_installer.note, /已装应用可独立于管理器.*未确认.*交给他人安装的包/);
  assert.match(unite.features.webwrap_standalone_installer.note, /独立应用.*不允许分享给未授权用户/);
  assert.match(unite.features.webwrap_transfer.note, /\.uniteconfig.*有效 Unite Pro 许可/);
});

test('Pake distribution channels retain separate release, licensing, and pricing facts', () => {
  const [cli, app, webcatalog, unite] = data.products;
  assert.deepEqual(data.products.map(p => [p.open_source,p.license,p.latest_release,p.latest_release_date]), [
    [true,'GPL-3.0-or-later','V3.21.0','2026-11-23'],
    [false,'专有许可','1.12.0','2026-11-27'],
    [false,'专有许可',null,null],
    [false,'专有许可','1.8.2','2026-11-17'],
    [true,'MIT',null,null],
    [false,'随 Apple Safari 提供',null,null],
    [false,'随 Google Chrome 提供',null,null],
    [false,'随 Microsoft Edge 提供',null,null],
    [true,'Firefox 源码主要为 MPL-2.0',null,null],
    [true,'GPL-3.0','1.4.9',null],
  ]);
  assert.match(cli.free_tier_limits, /Node\.js 22\.12\+.*不等于已签名或公证/);
  assert(cli.sources.some(s => s.endsWith('/LICENSE-EXCEPTION')));
  assert.match(app.price_summary, /免费制作 2 个应用.*US\$19.*合计 3 台/);
  assert.match(app.free_tier_limits, /7 天是购买退款窗口，不是免费的时间上限/);
  assert.deepEqual(app.prices.map(p => [p.price,p.period]), [['19','once']]);
  assert.match(webcatalog.free_tier_limits, /2 个桌面应用、2 个账号配置和 1 个空间.*Pro.*7 天试用.*未核实绑卡或续订/);
  assert.match(unite.free_tier_limits, /macOS 15.*“为 macOS 26 构建”不等于最低要求/);
  assert.deepEqual(unite.prices.map(p => [p.price,p.period]), [['39.99','once']]);
});

test('wrapper route, comparative dimensions and cover are localized in the developer group', () => {
  const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  for (const s of strings(data).filter(s => /[\u4e00-\u9fff]/.test(s))) {
    assert.equal(typeof en[s], 'string', s);
    assert.doesNotMatch(en[s], /[\u4e00-\u9fff]/, s);
  }
  assert.match(read('site/src/config.ts'), /"desktop-virtual-machines", "website-to-desktop"/);
  assert.match(read('site/src/i18n/labels.ts'), /"website-to-desktop": \{ zh: "网页封装桌面应用", en: "Website-to-desktop apps" \}/);
  assert.match(read('site/public/categories/website-to-desktop.svg'), /viewBox="0 0 480 260"/);
});

test('PWABuilder is a public HTTPS PWA packager, not an arbitrary URL wrapper', () => {
  const p = data.products.find(({ id }) => id === 'pwabuilder');
  assert.deepEqual(p.platforms,['Web']);
  assert.match(en[p.free_tier_limits],/public HTTPS URL and a complete web app manifest.*macOS and Linux installers are not confirmed/);
  assert.match(en[p.features.webwrap_standalone_installer.note],/MSIX or AppX bundles.*test package is not a store release.*Partner Center/);
  assert.equal(p.features.webwrap_cli_creation.value,'unknown');
});

test('Safari web apps are macOS-local and do not keep sharing Safari cookies', () => {
  const p = data.products.find(({ id }) => id === 'safari-add-to-dock');
  assert.deepEqual(p.platforms, ['macOS']);
  assert.match(en[p.price_summary], /macOS Sonoma 14 and later at no extra cost/);
  assert.match(en[p.free_tier_limits], /copy the site’s current Safari cookies.*does not continue sharing history, cookies/);
  assert.match(en[p.features.webwrap_custom_url.note], /without requiring a web app manifest/);
  assert.equal(p.features.webwrap_standalone_installer.value, 'no');
  assert.equal(p.features.webwrap_transfer.value, 'unknown');
});

test('Chrome and Edge app installations distinguish browser-local access from portable installers', () => {
  const chrome = data.products.find(({ id }) => id === 'chrome-install-page-as-app');
  const edge = data.products.find(({ id }) => id === 'edge-install-site-as-app');
  assert.deepEqual(chrome.platforms, ['Windows','macOS','Linux']);
  assert.deepEqual(chrome.sources.map(url => new URL(url).pathname), ['/chrome/answer/9658361','/chrome/answer/15085120']);
  assert.match(en[chrome.features.webwrap_visual_creation.note], /Create shortcut command is not web app installation/);
  assert.match(en[chrome.free_tier_limits], /Offline behavior depends on the site/);
  assert.deepEqual(edge.platforms, ['Windows']);
  assert.match(en[edge.free_tier_limits], /depend on Edge/);
  assert.match(en[edge.features.webwrap_visual_creation.note], /launching installed PWAs when you sign in to Windows/);
  assert.match(en[edge.features.webwrap_transfer.note], /same signed-in Edge profile.*reinstall.*does not migrate website data/);
  for (const app of [chrome, edge]) assert.equal(app.features.webwrap_standalone_installer.value, 'no');
});

test('Firefox and Mint keep browser profile and launcher portability boundaries explicit', () => {
  const firefox = data.products.find(({ id }) => id === 'firefox-web-apps');
  const mint = data.products.find(({ id }) => id === 'linux-mint-webapp-manager');
  assert.deepEqual(firefox.platforms, ['Windows']);
  assert.match(en[firefox.price_summary], /143 for direct Firefox installs and 150 for Microsoft Store installs/);
  assert.match(en[firefox.free_tier_limits], /does not isolate sign-in.*Linux support is disabled by default/);
  assert.deepEqual(mint.platforms, ['Linux']);
  assert.match(en[mint.price_summary], /1.4.9 builds cover Linux Mint 22 and LMDE 7/);
  assert.match(en[mint.features.webwrap_transfer.note], /still proposed.*not verified in a release/);
  for (const p of [firefox, mint]) assert.equal(p.features.webwrap_standalone_installer.value, 'no');
});
