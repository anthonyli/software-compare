import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const category = read('../../categories/web-analytics.json');
const [umami, cloudflare] = category.products;

test('analytics compares Umami self-hosting, measured cloud limits, and Cloudflare events', () => {
  assert.deepEqual(category.products.map((p) => p.id), ['umami', 'cloudflare-web-analytics', 'baidu-tongji', 'microsoft-clarity', 'google-analytics-4', 'matomo', 'plausible', 'fathom-analytics', 'posthog', 'vercel-web-analytics', 'goatcounter', '51la-v6', 'simple-analytics', 'pirsch', 'koko-analytics', 'openpanel-analytics', 'swetrix', 'rybbit']);
  assert.deepEqual(umami.prices.map((p) => p.price), ['0', '20', '0']);
  assert.match(umami.free_tier_limits, /1 个网站.*10 万事件.*6 个月/);
  assert.equal(umami.license, 'MIT');
  assert.equal(umami.features.self_host.value, 'yes');
  assert.equal(cloudflare.features.utm.value, 'no');
  assert.equal(cloudflare.features.custom_events.value, 'no');
  for (const product of category.products) {
    assert.deepEqual(Object.keys(product.features), category.features.map(({ key }) => key));
    assert.ok(product.sources.length >= 3);
  }
});

test('analytics distinguishes heatmaps, replay, and paid features', () => {
  const products = new Map(category.products.map((product) => [product.id, product]));
  const baidu = products.get('baidu-tongji');
  const clarity = products.get('microsoft-clarity');
  const ga4 = products.get('google-analytics-4');
  const matomo = products.get('matomo');
  assert.equal(baidu.features.heatmaps.value, 'yes');
  assert.equal(baidu.features.session_replay.value, 'unknown');
  assert.equal(clarity.prices[0].price, '0');
  assert.equal(clarity.features.session_replay.value, 'yes');
  assert.match(clarity.free_tier_limits, /30 天.*9 个月/);
  assert.match(ga4.free_tier_limits, /2 或 14 个月/);
  assert.equal(matomo.features.self_host.value, 'yes');
  assert.equal(matomo.features.session_replay.value, 'partial');
  assert.match(umami.features.heatmaps.note, /v3\.2.*Business.*200 美元.*Enterprise.*Hobby 和 Pro 不含/);
  assert.match(umami.features.session_replay.note, /v3\.1.*单独的录制脚本.*30 天/);
  assert.match(umami.features.behavior_funnel.note, /Hobby.*无需启用会话录制/);
  assert.match(baidu.features.heatmaps.note, /3 张.*通配符/);
  assert.equal(cloudflare.features.session_replay.value, 'no');
});

test('Plausible separates free self-hosting from the paid cloud trial and funnels', () => {
  const p = category.products.find(({ id }) => id === 'plausible');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(p.license, 'AGPL-3.0');
  assert.deepEqual(p.prices.map(({ price }) => price), ['0', '9', '19']);
  assert.match(en[p.free_tier_limits], /30-day trial with no credit card.*custom events.*two consecutive months/);
  assert.match(en[p.features.behavior_funnel.note], /Cloud Business or Enterprise.*not included in self-hosted CE/);
  assert.match(en[p.features.web_vitals.note], /custom events.*billable usage/);
  assert.equal(p.features.heatmaps.value, 'no');
  assert.equal(p.features.session_replay.value, 'no');
});

test('Fathom Analytics compares hosted pricing without conflating it with Fathom Lite', () => {
  const f = category.products.find(({ id }) => id === 'fathom-analytics');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(f.github_url, null);
  assert.equal(f.open_source, false);
  assert.equal(f.features.self_host.value, 'no');
  assert.match(en[f.features.self_host.note], /hosted only.*Fathom Lite is self-hostable/);
  assert.match(en[f.free_tier_limits], /7-day trial requires a card and bills automatically unless cancelled/);
  assert.match(en[f.price_summary], /15\/month for 50 sites.*100,000 pageviews and custom events/);
});

test('PostHog separates free cloud ingestion quotas, heatmap cap, and Hobby self-hosting', () => {
  const p = category.products.find(({ id }) => id === 'posthog');
  const en = read('../src/i18n/public-content-en.json');
  assert.match(en[p.license], /MIT.*Enterprise has a separate license/);
  assert.match(en[p.free_tier_limits], /not a trial and does not require a card.*1 million analytics events and 5,000 session recordings per month.*one month/);
  assert.match(en[p.features.heatmaps.note], /three selected pages.*adding a card/);
  assert.match(en[p.features.self_host.note], /official support and paid Cloud features are not included/);
  assert.equal(p.features.session_replay.value, 'yes');
});

test('Vercel Web Analytics distinguishes Hobby limits, Pro events, and Plus UTM reporting', () => {
  const p = category.products.find(({ id }) => id === 'vercel-web-analytics');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(p.open_source, false);
  assert.match(en[p.free_tier_limits], /personal non-commercial.*50,000 monthly events.*Collection pauses/);
  assert.match(en[p.price_summary], /0\.03 per 1,000 events.*10 per team per month/);
  assert.match(en[p.features.custom_events.note], /start on Pro.*12-month/);
  assert.match(en[p.features.utm.note], /Plus or Enterprise, not base Pro/);
  assert.equal(p.features.web_vitals.value, 'no');
  assert.match(en[p.features.web_vitals.note], /separate Vercel Speed Insights/);
});

test('GoatCounter distinguishes hosted usage and licenses from self-hosting', () => {
  const p = category.products.find(({ id }) => id === 'goatcounter');
  const en = read('../src/i18n/public-content-en.json');
  assert.match(en[p.license], /Modified EUPL-1[.]2.*ISC/);
  assert.match(en[p.free_tier_limits], /reasonable usage.*no published monthly event allowance/);
  assert.match(en[p.features.self_host.note], /SQLite or PostgreSQL/);
  assert.equal(p.features.utm.value, 'yes');
  assert.equal(p.features.session_replay.value, 'no');
});

test('51.LA V6 separates account pageviews, tracked events, detailed logs, and paid heatmaps', () => {
  const p = category.products.find(({ id }) => id === '51la-v6');
  const en = read('../src/i18n/public-content-en.json');
  assert.match(en[p.free_tier_limits], /3 million monthly pageviews across an account.*10,000 tracked events per month.*30 event definitions/);
  assert.match(en[p.free_tier_limits], /last 15 days, not all aggregate reports/);
  assert.match(en[p.features.heatmaps.note], /metered separately/);
  assert.equal(p.features.utm.value, 'yes');
  assert.equal(p.features.session_replay.value, 'unknown');
});

test('Simple Analytics and Pirsch separate free hosting, funnel semantics and licensed self-hosting', () => {
  const en = read('../src/i18n/public-content-en.json');
  const simple = category.products.find(({ id }) => id === 'simple-analytics');
  const pirsch = category.products.find(({ id }) => id === 'pirsch');
  assert.deepEqual(simple.prices.map(p => p.price), ['0', '20']);
  assert.match(en[simple.free_tier_limits], /five sites, one user and 30 days of history.*required badge.*fair-use/);
  assert.match(en[simple.features.behavior_funnel.note], /counted independently/);
  assert.deepEqual(pirsch.prices.map(p => p.price), ['6', '12']);
  assert.match(en[pirsch.free_tier_limits], /30 days or 100,000 pageviews.*five more days/);
  assert.match(en[pirsch.features.behavior_funnel.note], /ordered funnels of up to eight steps/);
  assert.match(en[pirsch.features.self_host.note], /Enterprise license.*public Go library/);
  for (const product of [simple, pirsch]) {
    assert.equal(product.open_source, false);
    for (const phrase of [product.summary, product.free_tier_limits, product.price_summary, ...product.prices.map(x=>x.note), ...Object.values(product.features).map(x=>x.note)]) assert(en[phrase], phrase);
  }
});

test('Koko limits free self-hosted analytics to WordPress and gates UTM and events', () => {
  const p = category.products.find(({ id }) => id === 'koko-analytics');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.platforms, ['WordPress']);
  assert.equal(p.license, 'GPL-3.0-or-later');
  assert.deepEqual(p.prices.map(({ price, currency, period }) => [price, currency, period]),
    [['0', 'EUR', null], ['59', 'EUR', '年'], ['99', 'EUR', '年'], ['249', 'EUR', '年']]);
  assert.match(en[p.free_tier_limits], /No account or card.*UTM, events and email reports require Pro/);
  assert.match(en[p.features.traffic.note], /default is a cookie.*hash cleared daily/);
  assert.equal(p.features.self_host.value, 'yes');
  assert.equal(p.features.utm.value, 'partial');
  assert.equal(p.features.custom_events.value, 'partial');
  assert.equal(p.features.session_replay.value, 'unknown');
  for (const phrase of [p.summary, p.price_summary, p.free_tier_limits, ...Object.values(p.features).map(f => f.note)]) assert(en[phrase], phrase);
});

test('Rybbit distinguishes free self-hosting, true annual charges, and replay', () => {
  const p = category.products.find(({ id }) => id === 'rybbit');
  const en = read('../src/i18n/public-content-en.json');
  assert.equal(p.license, 'AGPL-3.0');
  assert.deepEqual(p.prices.map(x=>[x.price,x.period]),[[0,null],['19','month'],['152','year'],['39','month'],['312','year']]);
  assert.match(en[p.free_tier_limits], /no permanent free tier.*UTC calendar month.*Collection pauses/);
  assert.equal(p.features.self_host.value,'yes');
  assert.equal(p.features.heatmaps.value,'no');
  assert.equal(p.features.session_replay.value,'yes');
  assert.match(en[p.features.session_replay.note], /Cloud Pro.*10%.*Input values are masked/);
  for (const phrase of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(x=>x.note)]) assert(en[phrase],phrase);
});
