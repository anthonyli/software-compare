import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/form-builders.json'),en=read('site/src/i18n/form-builders-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('form collection limits, storage and plan scopes stay distinct',()=>{
 const [t,g,y,f,j,h]=c.products;assert.deepEqual(c.products.map(p=>p.id),['tally-forms','google-forms','typeform','fillout','jotform','heyform']);
 assert.match(t.free_tier_limits,/50,000 条提交/);assert.match(t.free_tier_limits,/并非每月 50,000 条硬自动关闭/);assert.equal(t.prices.find(p=>p.plan==='Pro annual').price,'290');assert.match(t.free_tier_limits,/OAuth 或 API key 授权/);
 assert.match(g.free_tier_limits,/500,000 条响应限制，非每月额度/);assert.match(g.free_tier_limits,/2027 年 3 月/);assert.match(g.free_tier_limits,/删除响应不删除上传附件/);assert.match(g.free_tier_limits,/API 新表单默认未发布/);
 assert.equal(y.prices.find(p=>p.plan==='Business annual').price,'1092');assert.match(y.free_tier_limits,/所有表单合计每月 10 次/);assert.match(y.free_tier_limits,/自定义 typeform 子域不是自有域名/);
 assert.match(f.free_tier_limits,/官网 FAQ 超过月限仍收集响应/);assert.match(f.free_tier_limits,/前者 Free，后者 Business/);assert.equal(f.prices.find(p=>p.plan==='Business annual').price,'900');
 assert.match(j.free_tier_limits,/不会恢复当月提交或签名计数/);assert.match(j.free_tier_limits,/删除最旧响应/);assert.equal(j.prices.find(p=>p.plan==='Bronze GBP annual').currency,'GBP');assert.equal(j.features.offline.value,'partial');
 assert.equal(h.open_source,true);assert.equal(h.features.self_host.value,'yes');assert.match(h.free_tier_limits,/历史宣传的 250\/月免费不是现价/);assert.equal(h.prices.find(p=>p.plan==='Cloud Basic annual').price,'180');assert.match(h.free_tier_limits,/公开安全公告/);assert.match(h.free_tier_limits,/API key scopes/);
 for(const p of c.products){assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));for(const x of [p.summary,p.price_summary,p.free_tier_limits,...p.prices.map(y=>y.note),...Object.values(p.features).map(y=>y.note)]){assert.equal(typeof en[x],'string',x);assert.doesNotMatch(en[x],/[\u4e00-\u9fff]/,x)}}
});
test('verified Tally media exact icon and conservative placeholders',()=>{
 assert.equal(logos['tally-forms'],'https://tally.so/help/press-kit');
 const b=fs.readFileSync(new URL('../../site/public/product-logos/tally-forms.webp',import.meta.url));
 assert.equal(createHash('sha256').update(b).digest('hex'),'33f26c0b978e2ae4bd2828c1f699d7e685d6657f715b8213f10f6aa94d5fb84b');
 for(const p of c.products.slice(1))assert.equal(logos[p.id],undefined);
 const config=fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8');const office=config.match(/id: "office",[\s\S]*?slugs: \[([^\]]+)\]/)?.[1];assert(office?.includes('"form-builders"'));
});
