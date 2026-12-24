import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const cat=JSON.parse(fs.readFileSync(new URL('../../categories/database-clients.json',import.meta.url)));const readEn=(file)=>JSON.parse(fs.readFileSync(new URL('../src/i18n/'+file,import.meta.url)));
const en={...readEn('content-en.json'),...readEn('database-clients-en.json')};
test('database licenses and translated restrictions',()=>{for(const id of ['tableplus','datagrip']){const p=cat.products.find(p=>p.id===id);assert(p);assert.equal(p.open_source,false);assert.equal(p.github_url,null);for(const s of [p.summary,p.price_summary,p.free_tier_limits,p.pricing_model])assert(en[s]);}assert.match(cat.products.find(p=>p.id==='tableplus').free_tier_limits,/免费 Windows/);assert.match(cat.products.find(p=>p.id==='datagrip').free_tier_limits,/2025.2.4/);assert.equal(cat.products.find(p=>p.id==='dbeaver-community').collected_at,'2026-11-13');});

test('SQLite browser clients distinguish local write permissions and read-only publishing',()=>{
 const [sw,ds]=['sqlite-web','datasette'].map(id=>cat.products.find(p=>p.id===id));
 assert.deepEqual([sw.license,ds.license],['MIT','Apache-2.0']);assert.deepEqual([sw.latest_release,ds.latest_release],['0.8.2','0.65.7']);
 assert.match(sw.free_tier_limits,/仅设置密码环境变量不等于启用鉴权.*只读打开/);assert.equal(sw.features.data_edit.value,'yes');
 assert.equal(ds.features.data_edit.value,'partial');assert.match(ds.features.data_edit.note,/普通 SQL 编辑器只读.*可写预设查询/);
 assert.match(ds.free_tier_limits,/Python 3.10\+.*默认不要求身份验证.*1.0 alpha/);
 assert.match(ds.features.import_export.note,/100 MB.*可调整或禁用，不是付费限制/);
 for(const p of [sw,ds]){assert.equal(p.features.multi_engine.value,'no');assert.deepEqual(Object.keys(p.features),cat.features.map(f=>f.key));for(const t of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]){assert(en[t],t);assert.doesNotMatch(en[t],/[\u4e00-\u9fff]/);}}
});
