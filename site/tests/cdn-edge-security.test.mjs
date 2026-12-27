import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
const data = JSON.parse(read('categories/cdn-edge-security.json'));
const en = {...JSON.parse(read('site/src/i18n/content-en.json')), ...JSON.parse(read('site/src/i18n/cdn-edge-security-en.json'))};
const [cloudflare, cloudfront, fastly] = data.products;

test('CDN free allowances, account payment methods and excess use stay separate', () => {
  assert.deepEqual(data.products.map(p => p.id), ['cloudflare-free', 'cloudfront-flat-rate-free', 'fastly-full-site-delivery', 'tencent-edgeone-free']);
  const keys = data.features.map(f => f.key);
  for (const p of data.products) {
    assert.deepEqual(Object.keys(p.features), keys);
    assert(p.sources.length >= 3);
  }
  assert.match(data.notes, /不等于网站托管.*未开户、部署或实测流量/);
  assert.match(cloudflare.free_tier_limits, /512 MB.*默认不缓存.*大文件和视频另受/);
  assert.equal(cloudflare.features.cdn_payment.value, 'unknown');
  assert.equal(cloudflare.features.cdn_waf.value, 'partial');
  assert.equal(data.features.find(f => f.key === 'cdn_overage').label, '超出免费额度会自动收费');
  assert.deepEqual(data.products.map(p => p.features.cdn_overage.value), ['unknown', 'no', 'yes', 'no']);
  assert.match(cloudfront.free_tier_limits, /账号级 Free Tier 不适用.*有效付款方式/);
  assert.match(cloudfront.features.cdn_free_allowance.note, /每个分发每月 100 万请求、100 GB/);
  assert.match(cloudfront.features.cdn_overage.note, /不收超额费.*可能调整/);
  assert.match(fastly.features.cdn_free_allowance.note, /100 GB 和 100 万.*区域和月/);
  assert.match(fastly.features.cdn_overage.note, /自动计费.*US\$0\.12\/GB.*US\$0\.01/);
  assert.match(fastly.features.cdn_payment.note, /要求信用卡/);
  assert.equal(fastly.features.cdn_waf.value, 'paid');
});

test('CDN and edge security has complete bilingual catalog data and cloud registration', () => {
  const strings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : [];
  for (const s of strings(data).filter(s => /[\u4e00-\u9fff]/.test(s))) {
    assert.equal(typeof en[s], 'string', s);
    assert.doesNotMatch(en[s], /[\u4e00-\u9fff]/, s);
  }
  assert.match(read('site/src/config.ts'), /id: "cloud"[^\n]*"web-hosting", "overseas-vps", "http-web-servers", "cdn-edge-security", "cloud-sql-databases"/);
  assert.match(read('site/src/i18n/labels.ts'), /"cdn-edge-security": \{ zh: "CDN 与边缘安全", en: "CDN and edge security" \}/);
  assert.match(read('site/src/pages/c/[slug].astro'), /category.slug === "cdn-edge-security".*data-cdn-edge-notes.*tr\(category.notes\)/);
});

test('EdgeOne separates free security acceleration from Makers and paid plans',()=>{
 const p=data.products.find(p=>p.id==='tencent-edgeone-free');assert(p);assert.equal(p.open_source,false);assert.equal(p.verified_at,'2026-12-24');
 assert.match(p.summary,/不是 EdgeOne Makers/);
 assert.match(p.free_tier_limits,/国内站与国际站均列免费内测.*任一站使用一次.*实名且域名需 ICP 备案/);
 assert.match(p.free_tier_limits,/不承诺无限商业流量或 SLA.*大文件/);
 assert.match(p.features.cdn_free_allowance.note,/流量及请求不限量.*300 万请求和 300 万毫秒/);
 assert.match(p.features.cdn_overage.note,/规则失效，不自动计费/);
 assert.equal(p.features.cdn_overage.value,'no');
 assert.equal(p.features.cdn_waf.value,'partial');
 assert.match(p.features.cdn_payment.note,/国际站.*无需信用卡.*国内站.*未单独核实/);
 assert.equal(p.features.cdn_payment.value,'partial');
});
