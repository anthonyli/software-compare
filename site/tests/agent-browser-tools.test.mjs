import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root=new URL('../../',import.meta.url);
const c=JSON.parse(fs.readFileSync(new URL('categories/agent-browser-tools.json',root)));
const en={...JSON.parse(fs.readFileSync(new URL('site/src/i18n/content-en.json',root))),...JSON.parse(fs.readFileSync(new URL('site/src/i18n/agent-browser-additions-en.json',root)))};
const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];
test('independent agent browser tools have sources, bilingual text and complete features',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['agent-browser','browser-use','stagehand','playwright-mcp','chrome-devtools-mcp','skyvern','playwright-cli','lightpanda']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3);assert.equal(p.collected_at,['chrome-devtools-mcp','skyvern','playwright-cli','lightpanda'].includes(p.id)?'2026-12-24':'2026-11-17');assert.equal(p.open_source,true);}
 for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);
 const config=fs.readFileSync(new URL('site/src/config.ts',root),'utf8');assert.match(config,/"database-clients", "api-clients", "agent-browser-tools"/);
});
test('tools do not conflate open source with free models, isolated sessions or browser engines',()=>{
 const [cli,bu,sdk,mcp]=c.products;
 assert.equal(cli.license,'Apache-2.0');assert.equal(bu.license,'MIT');assert.equal(sdk.license,'MIT');assert.equal(mcp.license,'Apache-2.0');
 assert.match(cli.summary,/不是自主规划模型/);assert.equal(cli.features.natural_language.value,'partial');
 assert.match(bu.free_tier_limits,/Browser\(\) 默认 Cloud/);assert.match(bu.price_summary,/不含云浏览器和代理/);
 assert.match(mcp.free_tier_limits,/默认持久 profile/);assert.match(mcp.free_tier_limits,/不构成安全边界且不影响重定向/);
 assert.match(sdk.price_summary,/不代表托管服务可免费自建/);assert.equal(sdk.features.existing_session.value,'unknown');
});

test('category renders boundaries and costs rather than only capability badges',()=>{
 const source=fs.readFileSync(new URL('site/src/pages/c/[slug].astro',root),'utf8');
 assert.match(source,/const showContext = .*category.slug === "agent-browser-tools"/);
 assert.match(source,/data-agent-browser-notes/);
 assert.match(source,/category.slug === "agent-browser-tools" \|\| category.slug === "browsers"\) && <p[^>]*><T zh=\{p.price_summary\}/);
});

test('Chrome DevTools pinned licensing and Skyvern self-hosted/cloud costs are distinct',()=>{
 const chrome=c.products.find(p=>p.id==='chrome-devtools-mcp'),sky=c.products.find(p=>p.id==='skyvern');
 assert.equal(chrome.license,'BSD-3-Clause');assert.equal(chrome.latest_release,'1.17.0');
 assert.match(chrome.price_summary,/1.16.0 为 Apache-2.0/);assert.match(chrome.free_tier_limits,/CrUX.*URL/);
 assert.equal(chrome.features.natural_language.value,'partial');assert.equal(sky.license,'AGPL-3.0');
 assert.deepEqual(sky.prices.map(x=>x.price),['免费','29','149']);
 assert.match(sky.free_tier_limits,/14 天试用共 30,000 积分，需合格银行卡/);
 assert.match(sky.free_tier_limits,/预定订阅日期.*可能到期扣款/);
 assert.match(sky.free_tier_limits,/遥测含任务起始 URL/);assert.equal(sky.features.structured_snapshot.value,'partial');
});

test('Playwright CLI and Lightpanda distinguish browser sessions, model costs and cloud limits',()=>{
 const cli=c.products.find(p=>p.id==='playwright-cli'), lp=c.products.find(p=>p.id==='lightpanda');
 assert.equal(cli.license,'Apache-2.0');assert.equal(cli.latest_release,'0.1.27');assert.equal(cli.features.natural_language.value,'partial');
 assert.match(cli.free_tier_limits,/关浏览器即丢失 Cookie.*继承登录状态.*不等同隔离/);
 assert.equal(lp.license,'AGPL-3.0-only');assert.equal(lp.latest_release,'1.0.10');
 assert.equal(lp.features.existing_session.value,'partial');assert.equal(lp.features.natural_language.value,'yes');
 assert.match(lp.free_tier_limits,/Windows 10\+\/Server 2016\+ 通过 WSL/);
 assert.match(lp.free_tier_limits,/不能替代 Chrome 的像素级验收/);
 assert.match(lp.free_tier_limits,/用完停止至月度重置/);
 assert.match(lp.free_tier_limits,/CDP 最长 15 分钟.*MCP 闲置 5 分钟/);
 assert.deepEqual(lp.prices.map(x=>x.price),['免费','免费','19','询价']);
 assert.match(lp.prices[1].note,/10 浏览器小时、5 并发/);assert.match(lp.prices[2].note,/300 浏览器小时、30 并发.*0.08/);
 assert(lp.sources.includes('https://github.com/lightpanda-io/browser/blob/1.0.10/LICENSING.md'));
 assert(cli.sources.includes('https://github.com/microsoft/playwright-cli/blob/v0.1.27/LICENSE'));
 const src=fs.readFileSync(new URL('site/src/lib/display.ts',root),'utf8');const leak=src.slice(src.indexOf('const LEAK ='),src.indexOf('export const PRICE_CAVEAT'));const fn=src.slice(src.indexOf('export function cleanPublicText'),src.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');const clean=new Function(leak+fn+';return cleanPublicText;')();
 for(const p of [cli,lp])for(const v of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(x=>x.note),...Object.values(p.features).map(f=>f.note)]){assert.equal(clean(v),v);assert(en[v],v);assert.doesNotMatch(en[v],/[\u4e00-\u9fff]/);}
});
