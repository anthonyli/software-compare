import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

test('Swetrix distinguishes user timings, Cloud quota and self-hosted replay', () => {
 const p = read('../../categories/web-analytics.json').products.find(x=>x.id==='swetrix');
 assert.equal(p.license,'AGPL-3.0');
 assert.deepEqual(p.prices.map(x=>x.price),[0]);
 assert.match(p.free_tier_limits,/14 天.*付款方式.*跨项目.*回放另有配额/);
 assert.equal(p.features.web_vitals.value,'partial');
 assert.match(p.features.web_vitals.note,/TTFB.*未核实完整 Core Web Vitals/);
 assert.equal(p.features.heatmaps.value,'unknown');
 assert.equal(p.features.self_host.value,'yes');
 assert.match(p.features.session_replay.note,/Cloud Plus.*5\.5\.0.*S3 兼容/);
 const en={...read('../src/i18n/content-en.json'),...read('../src/i18n/public-content-en.json')};
 for(const s of [p.summary,p.price_summary,p.free_tier_limits,p.prices[0].plan,...Object.values(p.features).map(f=>f.note)]) assert(en[s],s);
});
