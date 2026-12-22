import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const data = JSON.parse(read('categories/rss-readers.json'));
const en = { ...JSON.parse(read('site/src/i18n/content-en.json')), ...JSON.parse(read('site/src/i18n/public-content-en.json')) };
const [nnw, fluent, fresh, guard, miniflux, newsflash, capy, newsboat, inoreader, feedly, commafeed, ttRss, newsblur, feedbin] = data.products;
const keys = ['rss_direct','rss_opml','rss_offline','rss_sync','rss_fulltext','rss_selfhost'];

test('client subscriptions, downloaded content, web extraction and self-hosted aggregation are separate', () => {
  assert.deepEqual(data.features.map(f => f.key), keys);
  assert.deepEqual(data.products.map(p => p.id), ['netnewswire','fluent-reader','freshrss','rss-guard','miniflux','newsflash','capy-reader','newsboat','inoreader','feedly','commafeed','tiny-tiny-rss','newsblur','feedbin','readwise-reader','vienna-rss','feeder-android']);
  assert.deepEqual(data.products.map(p => keys.map(k => p.features[k].value)), [
    ['yes','yes','partial','yes','yes','no'],
    ['yes','yes','partial','yes','yes','no'],
    ['no','yes','no','yes','yes','yes'],
    ['yes','yes','partial','yes','yes','no'],
    ['no','yes','no','yes','yes','yes'],
    ['yes','yes','partial','yes','yes','no'],
    ['yes','yes','partial','yes','yes','no'],
    ['yes','yes','partial','yes','no','no'],
    ['no','yes','paid','yes','yes','no'],
    ['no','yes','unknown','yes','yes','no'],
    ['no','yes','unknown','yes','unknown','yes'],
    ['no','yes','unknown','yes','yes','yes'],
    ['no','yes','partial','yes','paid','yes'],
    ['no','yes','unknown','yes','yes','yes'],
    ['no','yes','yes','yes','yes','no'],
    ['yes','yes','partial','yes','unknown','no'],
    ['yes','yes','partial','yes','yes','no'],
  ]);
  for (const p of data.products) assert.deepEqual(Object.keys(p.features), keys);
  assert.match(data.notes, /无需同步账号不等于无需联网.*不比较音乐串流/);
  assert.match(nnw.features.rss_offline.note, /本机账号.*未下载.*刷新订阅源仍需网络/);
  assert.match(nnw.features.rss_fulltext.note, /Feedbin 托管的服务器.*与选择 Feedbin 同步账号是两件事/);
  assert.match(nnw.features.rss_direct.note, /不收集应用使用统计.*可选择提交崩溃日志.*第三方.*分析/);
  assert.match(fluent.features.rss_fulltext.note, /Mercury Parser.*不能保证/);
  assert.match(fresh.features.rss_fulltext.note, /CSS 选择器.*自己的服务器/);
  assert.match(fresh.features.rss_offline.note, /需要连接自己的 FreshRSS 实例.*第三方客户端/);
});

test('NetNewsWire tagged builds supersede stale Reddit and OS guidance; costs and platforms are scoped', () => {
  assert.deepEqual(data.products.map(p => [p.license,p.latest_release,p.latest_release_date,p.platforms]), [
    ['MIT','7.3.1',null,['macOS','iOS','iPadOS']],
    ['BSD-3-Clause','v1.3.2','2026-10-30',['macOS','Windows','Linux']],
    ['AGPL-3.0','1.31.0','2026-11-23',['Web','Linux']],
    ['GPL-3.0','5.3.0',null,['macOS','Windows','Linux']],
    ['Apache-2.0','2.3.5',null,['Web','Linux']],
    ['GPL-3.0-or-later','6.0.2','2026-11-04',['Linux']],
    ['GPL-3.0-only','2026.11.1217',null,['Android']],
    ['MIT','2.45.1','2026-11-05',['Linux','macOS']],
    ['Proprietary',null,null,['Web','iOS','Android']],
    ['Proprietary',null,null,['Web','iOS','Android']],
    ['Apache-2.0','7.6.2','2026-12-02',['Web','Linux','Windows']],
    ['GPL-3.0-or-later',null,null,['Web','Linux']],
    ['MIT',null,null,['Web','macOS','iOS','iPadOS','Android']],
    ['MIT',null,null,['Web','iOS','iPadOS']],
    ['Proprietary',null,null,['Web','macOS','Windows','iOS','iPadOS','Android']],
    ['Apache-2.0','3.10.8','2026-07-19',['macOS']],
    ['GPL-3.0','2.26.0','2026-11-23',['Android']],
  ]);
  assert.match(nnw.free_tier_limits, /Mac 7\.3\.1 需 macOS 15\+.*iOS 7\.3\.1（7244）.*iOS\/iPadOS 18\+.*官网却写 iOS 26\+.*两个发布说明.*停止刷新 Reddit/);
  assert(nnw.sources.some(s => s.endsWith('/mac-7.3.1')));
  assert(nnw.sources.some(s => s.endsWith('/iOS-7.3.1-7244')));
  assert(nnw.sources.some(s => s.endsWith('/NetNewsWire_project.xcconfig')));
  assert.match(nnw.price_summary, /应用免费.*所需账号、托管或订阅费用各自计算/);
  assert.match(fluent.free_tier_limits, /不包含另有发布渠道的移动项目/);
  assert.match(fresh.price_summary, /机器、存储与托管费用自理/);
});

test('office group and localized landing preserve the prior three categories', () => {
  const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  for (const s of strings(data).filter(s => /[\u4e00-\u9fff]/.test(s))) {
    assert.equal(typeof en[s], 'string', s);
    assert.doesNotMatch(en[s], /[\u4e00-\u9fff]/, s);
  }
  assert.match(read('site/src/config.ts'), /"quick-translation-ocr".*"input-source-switchers".*"chinese-input-methods".*"rss-readers"/);
  assert.match(read('site/src/i18n/labels.ts'), /"rss-readers": \{ zh: "RSS 阅读器", en: "RSS readers" \}/);
  assert.match(read('site/src/pages/c/[slug].astro'), /category.slug === "rss-readers".*data-rss-reader-notes.*tr\(category.notes\)/);
  assert.match(read('site/public/categories/rss-readers.svg'), /viewBox="0 0 480 260"/);
});

test('RSS Guard distinguishes local reading from service-backed sync and hosting', () => {
  assert.match(guard.features.rss_offline.note, /保存已获取.*仍需联网/);
  assert.match(guard.features.rss_sync.note, /本机账号状态不自动跨设备.*Google Reader API/);
  assert.match(guard.features.rss_selfhost.note, /本身不是聚合服务器/);
  assert(guard.sources.some(s => s.endsWith('/5.3.0/LICENSE.md')));
});

test('Miniflux is a PostgreSQL server with a partial client API and no web article cache', () => {
  assert.match(miniflux.free_tier_limits, /自托管版.*PostgreSQL 11/);
  assert.match(miniflux.features.rss_opml.note, /完整实例备份.*PostgreSQL/);
  assert.match(miniflux.features.rss_sync.note, /NetNewsWire.*RSS Guard.*部分 Google Reader API/);
  assert.match(miniflux.features.rss_offline.note, /只缓存离线提示页，不缓存文章/);
  assert(miniflux.sources.some(s => s.endsWith('/2.3.5/internal/ui/static/js/service_worker.js')));
});

test('Newsflash is a Linux client with local feeds, backend-specific syncing and no GitHub upstream', () => {
  assert.equal(newsflash.github_url, null);
  assert.match(newsflash.source_url, /^https:\/\/gitlab\.com\//);
  assert.match(newsflash.features.rss_opml.note, /导入要求当前账号支持管理订阅/);
  assert.match(newsflash.features.rss_offline.note, /已存到本机.*未缓存.*仍需要联网/);
  assert.match(newsflash.features.rss_sync.note, /Miniflux.*FreshRSS.*本机模式不自动跨设备同步/);
  assert.match(newsflash.features.rss_selfhost.note, /不是聚合服务器/);
});

test('Capy Reader distinguishes local feeds, cached reading and native Miniflux authorization', () => {
  assert.match(capy.free_tier_limits, /Android 11.*崩溃报告由用户选择开启/);
  assert.match(capy.features.rss_direct.note, /不需要同步账号/);
  assert.match(capy.features.rss_offline.note, /已缓存.*未缓存.*仍需要网络/);
  assert.match(capy.features.rss_sync.note, /原生 API.*API 令牌.*Google Reader 兼容连接是两种方式/);
  assert.match(capy.features.rss_selfhost.note, /本身不是聚合服务器/);
  assert(capy.sources.some(s => s.endsWith('/discussions/1749')));
});

test('Newsboat distinguishes a terminal HTML renderer from original-page extraction', () => {
  assert.match(newsboat.features.rss_fulltext.note, /订阅源提供的内容.*外部浏览器.*不会自动提取/);
  assert.match(newsboat.features.rss_sync.note, /Miniflux.*API 令牌.*不会自动跨设备/);
  assert.match(newsboat.features.rss_offline.note, /本机缓存.*未缓存.*需网络/);
  assert(newsboat.sources.some(s => s.endsWith('/r2.45.1/LICENSE')));
});

test('NetNewsWire article themes link to the official guides and original MiaoYan theme', () => {
  assert.match(nnw.summary, /Mac、iPhone 和 iPad.*第三方文章主题.*妙言/);
  assert.match(en[nnw.summary], /Mac, iPhone, and iPad.*third-party article themes.*MiaoYan/);
  for (const source of [
    'https://netnewswire.com/help/mac/6.1/en/themes.html',
    'https://netnewswire.com/help/ios/6.1/en/themes.html',
    'https://github.com/tw93/MiaoYan-NetNewsWire-Theme',
  ]) assert(nnw.sources.includes(source));
});

test('Inoreader distinguishes manual full text from paid persistence and mobile offline', () => {
  assert.match(inoreader.price_summary, /150 个 RSS 源.*每年 90 美元/);
  assert.deepEqual(inoreader.prices.slice(1).map(({price, period}) => [price, period]), [['9.99','month'],['90','year']]);
  assert.match(inoreader.features.rss_fulltext.note, /免费版可手动逐篇.*Pro 可保留/);
  assert.match(inoreader.features.rss_offline.note, /Pro 在 iOS 和 Android.*网页端仍需联网/);
  assert.match(inoreader.features.rss_direct.note, /服务端刷新.*没有无需云端账号的本机订阅模式/);
  assert.match(inoreader.features.rss_opml.note, /不备份文章内容或已读状态/);
});

test('Feedly distinguishes source quotas, web OPML, and unverified offline reading', () => {
  assert.match(feedly.free_tier_limits, /100 个来源.*3 个订阅分组.*3 个收藏板.*Pro\+/);
  assert.match(feedly.price_summary, /当前结账价以及 Pro\+ 价格未确认/);
  assert.equal(feedly.prices.length, 1);
  assert.match(feedly.features.rss_opml.note, /仅网页端.*不包含收藏板或稍后阅读文章/);
  assert.equal(feedly.features.rss_offline.value, 'unknown');
  assert.match(feedly.features.rss_fulltext.note, /原文没有付费墙.*并非每篇/);
});

test('CommaFeed distinguishes public-instance retention from self-hosting and native app capabilities', () => {
  assert.match(commafeed.free_tier_limits, /公共实例每个订阅源最多保留 500 篇文章且最长 365 天.*连续 30 天.*暂停刷新/);
  assert.match(en[commafeed.free_tier_limits], /500 articles per feed for up to 365 days.*pause after 30 days/);
  assert.match(commafeed.features.rss_selfhost.note, /Docker.*Linux 和 Windows 服务端包.*H2/);
  assert.match(commafeed.features.rss_sync.note, /Fever 和 Google Reader 兼容接口/);
  assert.equal(commafeed.features.rss_offline.value, 'unknown');
  assert.equal(commafeed.features.rss_fulltext.value, 'unknown');
  assert.ok(commafeed.sources.includes('https://github.com/Athou/commafeed/discussions/1567'));
});

test('Tiny Tiny RSS identifies the maintained server fork and optional plugin boundaries', () => {
  assert.match(ttRss.free_tier_limits, /2025 年 11 月停止.*Linux amd64 和 arm64.*旧 Android.*历史参考/);
  assert.match(en[ttRss.free_tier_limits], /maintained server fork.*old Android app.*historical reference/);
  assert.match(ttRss.features.rss_sync.note, /内置 JSON API.*Google Reader.*插件/);
  assert.match(ttRss.features.rss_fulltext.note, /Readability.*不保证/);
  assert.equal(ttRss.features.rss_offline.value, 'unknown');
  assert.ok(ttRss.sources.some(s=>s.endsWith('/Android-Client.html')));
});

test('NewsBlur separates hosted tiers, downloaded reading and MIT self-hosting', () => {
  assert.deepEqual(newsblur.prices.slice(1).map(({price,period})=>[price,period]), [['36','year'],['99','year'],['29','month']]);
  assert.match(newsblur.price_summary, /64 个站点.*每年 36 美元.*每年 99 美元.*每月 29 美元/);
  assert.match(newsblur.free_tier_limits, /30 天.*无需信用卡.*1,024、4,096 和 10,000/);
  assert.match(en[newsblur.features.rss_offline.note], /downloaded stories offline.*Web offline reading was not verified/);
  assert.match(en[newsblur.features.rss_fulltext.note], /Hosted Premium and higher plans.*Text view/);
  assert.match(newsblur.features.rss_selfhost.note, /MIT.*Docker Compose/);
});

test('Feedbin keeps the paid hosted service, optional clients and MIT server distinct', () => {
  assert.deepEqual(feedbin.prices.map(({price,period})=>[price,period]), [['7','month'],['70','year']]);
  assert.match(feedbin.free_tier_limits, /30 天.*无需信用卡.*没有长期免费档/);
  assert.match(en[feedbin.features.rss_sync.note], /third-party clients.*Mac and Android.*not official native clients/);
  assert.match(en[feedbin.features.rss_selfhost.note], /MIT-licensed.*PostgreSQL.*does not support open-source installations/);
  assert.equal(feedbin.features.rss_offline.value, 'unknown');
  assert.ok(feedbin.sources.some(s=>s.endsWith('/settings/imports/index.html.erb')));
});

test('Reader separates its own subscription from Full Readwise and scopes offline RSS', () => {
  const p=data.products.find(product=>product.id==='readwise-reader');
  assert.equal(p.open_source,false);
  assert.deepEqual(p.prices.map(({plan,price,period})=>[plan,price,period]),[['Reader only','8.99','month'],['Reader only','95.88','year'],['Full Readwise','12.99','month'],['Full Readwise','119.88','year']]);
  assert.match(p.free_tier_limits,/30 天.*没有长期免费档/);
  assert.equal(p.features.rss_direct.value,'no');
  assert.equal(p.features.rss_offline.value,'yes');
  assert.match(p.features.rss_offline.note,/Feed 默认不缓存.*网页需提前在线打开.*桌面应用可离线打开/);
  assert.match(en[p.features.rss_offline.note],/not cached by default.*web app while online first.*desktop app can open offline/);
  assert.equal(p.features.rss_selfhost.value,'no');
  assert.match(p.features.rss_opml.note,/OPML 不迁移阅读进度或文章/);
});

test('Vienna is a free native Mac client with optional Open Reader sync', () => {
  const p = data.products.find(({ id }) => id === 'vienna-rss');
  assert.deepEqual(p.platforms, ['macOS']);
  assert.equal(p.license, 'Apache-2.0');
  assert.equal(p.open_source, true);
  assert.match(p.free_tier_limits, /3\.10\.8.*10\.13.*3\.11\.0.*10\.15.*不需 Vienna 账号/);
  assert.match(p.features.rss_direct.note, /RSS、Atom 和 JSON Feed.*应用保持运行/);
  assert.match(p.features.rss_opml.note, /不包含文章内容或阅读状态/);
  assert.match(p.features.rss_sync.note, /Open Reader.*FreshRSS.*不会自动跨设备同步/);
  assert.equal(p.features.rss_fulltext.value, 'unknown');
  assert.equal(p.features.rss_selfhost.value, 'no');
});

test('FreshRSS migration preserves documented article states outside OPML', () => {
  for (const p of [fresh, ttRss]) {
    const feature = p.features.rss_opml;
    assert.equal(feature.value, 'yes');
    assert.match(feature.note, /OPML.*订阅.*第三方 JSON 导出器.*源数据库/);
    assert.match(en[feature.note], /read, unread and starred states.*access to the source database/);
    assert(p.sources.includes('https://github.com/FreshRSS/FreshRSS/blob/1.31.0/docs/en/users/04_Subscriptions.md'));
    assert(p.sources.includes('https://github.com/robertdahlem/export_ttrss/blob/369b6b333f61cfb0f78ad4a53aecf8f264ec29e7/README.md'));
  }
  assert.match(fresh.features.rss_opml.note, /不是完整备份/);
  assert.match(ttRss.features.rss_opml.note, /单独备份 PostgreSQL/);
});

test('Feeder keeps no-account Android reading distinct from optional beta device sync', () => {
  const p = data.products.find(p => p.id === 'feeder-android');
  assert.match(p.free_tier_limits, /Android 10/);
  assert.match(p.features.rss_sync.note, /测试版.*订阅列表和已读状态.*不等于兼容 FreshRSS/);
  assert.match(en[p.features.rss_sync.note], /marked beta.*subscriptions and read status.*not compatibility/);
  assert.match(p.features.rss_offline.note, /已下载.*刷新仍需联网/);
  assert.match(p.features.rss_fulltext.note, /设备上提取正文/);
  assert.equal(p.features.rss_selfhost.value, 'no');
});
