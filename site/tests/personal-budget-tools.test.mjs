import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'),json=p=>JSON.parse(read(p)),cat=json('categories/personal-budget-tools.json'),en=json('site/src/i18n/personal-budget-tools-en.json'),logos=json('site/src/lib/product-logo-sources.json');
test('Personal finance catalog distinguishes subscription, bank coverage, multi-currency, backups and encryption',()=>{
 const [a,f,g,m,y]=cat.products;
 assert.deepEqual(cat.products.map(x=>x.id),['actual-budget','firefly-iii','gnucash','money-manager-ex','ynab']);
 assert.equal(a.features.multi_currency.value,'partial');assert.match(a.free_tier_limits,/银行 token 存于服务端明文/);assert.match(a.free_tier_limits,/GoCardless（不接受新账号）/);assert.match(a.free_tier_limits,/日元等无小数货币金额比例问题/);assert.match(a.price_summary,/\$15\/年/);
 assert.equal(f.features.bank_import.value,'partial');assert.match(f.free_tier_limits,/Data Importer 独立运行，不直接连接银行/);assert.match(f.free_tier_limits,/跨币种统一预算/);
 assert.equal(g.features.double_entry.value,'yes');assert.match(g.free_tier_limits,/未内置账本密码加密/);assert.match(g.free_tier_limits,/不把软件当作只读银行聚合工具/);
 assert.equal(m.features.multi_currency.value,'yes');assert.match(m.free_tier_limits,/\.mmb 是未加密 SQLite，\.emb 为可选 AES 加密/);assert.match(m.free_tier_limits,/大陆 iOS 商店说明免费下载安装、简中、iOS\/iPadOS 17.6\+/);assert.match(m.free_tier_limits,/BYOC 文件同步不等于并发协作/);
 assert.equal(y.pricing_model,'订阅制');assert.deepEqual(y.prices.map(x=>[x.price,x.currency,x.period]),[['109','USD','year'],['14.99','USD','month']]);assert.equal(y.features.multi_currency.value,'no');assert.match(y.free_tier_limits,/无持续免费档/);assert.match(y.free_tier_limits,/中国、日本银行直连未获官网支持证据/);assert.match(y.free_tier_limits,/Android 不支持/);assert.match(y.free_tier_limits,/最多 6 人/);
 for(const x of cat.products){assert.equal(logos[x.id],x.id==='firefly-iii'?"https://github.com/firefly-iii/docs/blob/310690f22e1d7c697be371c872d814189da7b746/docs/docs/images/explanation/more-information/logo/logo.png":x.id==='gnucash'?"https://raw.githubusercontent.com/Gnucash/gnucash/78dc26fddc4884c99cc494075584a668f49b5332/data/pixmaps/hicolor/scalable/apps/gnucash-icon.svg":undefined);assert.deepEqual(Object.keys(x.features),cat.features.map(y=>y.key));for(const k of [x.summary,x.price_summary,x.free_tier_limits,x.latest_release_date_note,...x.prices.map(y=>y.note),...Object.values(x.features).map(y=>y.note)].filter(Boolean)){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k)}}
 assert.match(read('site/src/config.ts'),/"spreadsheets", "personal-budget-tools", "business-intelligence"/);assert.match(read('site/src/pages/c/[slug].astro'),/data-personal-budget-notes/);
});
