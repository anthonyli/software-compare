import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/mind-mapping-tools.json'),en=read('site/src/i18n/mind-mapping-tools-en.json');
const [x,m,f,s]=c.products;
test('mind mapping comparisons cover pricing, data portability, collaboration and AI scope',()=>{
 assert.deepEqual(c.products.map(p=>p.id),['xmind','mindnode','freeplane','simplemind']);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(f=>f.key));assert(p.sources.length>=3);assert(p.prices.length)}
 assert.match(x.free_tier_limits,/在线导图数量上限不等于本地文件上限/);assert.match(x.free_tier_limits,/每月 500 AI credits/);
 assert.match(m.free_tier_limits,/Mac MCP 仅本地 stdio，默认只读/);assert.match(m.free_tier_limits,/浏览器查看 14 天/);
 assert.equal(f.license,'GPL-2.0-or-later');assert.match(f.free_tier_limits,/MCP 默认关闭，仅回环地址且需要 token/);assert.equal(f.features.ai.value,'yes');
 assert.match(s.free_tier_limits,/Windows 30 天完整试用/);assert.match(s.free_tier_limits,/不支持实时多人编辑/);
});
test('mind mapping facts have bilingual notes and office grouping',()=>{
 for(const x of [c.notes,...c.products.flatMap(p=>[p.summary,p.price_summary,p.free_tier_limits,...(p.latest_release_date_note?[p.latest_release_date_note]:[]),...p.prices.map(x=>x.note),...Object.values(p.features).map(x=>x.note)])]){assert.equal(typeof en[x],'string',x);assert(en[x].length>0);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}
 const t=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8');
 assert.match(t('site/src/config.ts'),/"collaborative-whiteboards", "mind-mapping-tools", "note-taking"/);
 assert.match(t('site/src/i18n/labels.ts'),/"mind-mapping-tools": \{ zh: "思维导图", en: "Mind mapping tools" \}/);
 assert.match(t('site/public/categories/mind-mapping-tools.svg'),/viewBox="0 0 480 260"/);
});
