import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>JSON.parse(fs.readFileSync(new URL(p,import.meta.url),'utf8'));
const cat=read('../../categories/database-clients.json'),en=read('../src/i18n/database-clients-en.json');
test('DbVisualizer separates free SQL/grid export from Pro editing and perpetual version rights',()=>{
 const p=cat.products.find(p=>p.id==='dbvisualizer');assert.equal(p.open_source,false);
 assert.deepEqual(p.prices.map(x=>x.price),['0','199','89','229','119']);
 assert.match(p.price_summary,/可商用.*首年 USD 199.*续年 USD 89.*首年 USD 229.*续年 USD 119/);
 assert.match(p.price_summary,/版本可永久使用.*未来版本更新与支持需续订/);
 assert.match(p.free_tier_limits,/21 天 Pro 试用无需账号或信用卡/);
 assert.equal(p.features.data_edit.value,'partial');assert.equal(p.features.import_export.value,'partial');
 assert.match(p.features.import_export.note,/CSV、HTML/);
});
test('SQLPro Studio subscription portability and single-platform lifetime remain distinct',()=>{
 const p=cat.products.find(p=>p.id==='sqlpro-studio');assert.equal(p.open_source,false);
 assert.deepEqual(p.prices.map(x=>x.price),['15.99','99.99','219.99']);
 assert.match(p.price_summary,/单平台.*Apple 商店订阅仅购买平台有效/);
 assert.match(p.free_tier_limits,/7 天免信用卡试用.*学生可申请一年免费许可/);
 assert.deepEqual(p.platforms,['macOS','Windows','iOS','Android']);
 for(const x of cat.products.filter(x=>['dbvisualizer','sqlpro-studio'].includes(x.id)))for(const key of [x.summary,x.price_summary,x.free_tier_limits,...Object.values(x.features).map(f=>f.note)])assert(en[key],key);
});
test('SQLPro Studio uses its explicitly permitted press icon; DbVisualizer uses site mark',()=>{
 const s=read('../src/lib/product-logo-sources.json');
 assert.equal(s['sqlpro-studio'],'https://www.sqlprostudio.com/press-kit/logo/sqlpro-studio-icon-512.png');
 assert(!('dbvisualizer' in s));
 const blob=fs.readFileSync(new URL('../public/product-logos/sqlpro-studio.webp',import.meta.url));
 assert.equal(createHash('sha256').update(blob).digest('hex'),'2161f62febb5d36768b44bfb254499780a59ebb7151cfb2a745b60d6a61a8312');
 assert.match(fs.readFileSync(new URL('../public/licenses/product-logos/sqlpro-studio.txt',import.meta.url),'utf8'),/official|Official/);
});
