import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));const c=read('categories/database-clients.json'),p=c.products.find(p=>p.id==='dbx'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/public-content-en.json')};
test('DBX identity, license and platform metadata are sourced without fabricated metrics',()=>{assert(p);assert.equal(p.github_url,'https://github.com/t8y2/dbx');assert.equal(p.license,'Apache-2.0');assert.equal(p.open_source,true);assert.deepEqual(p.platforms,['Windows','macOS','Linux','Web']);for(const k of ['github_stars','maintenance_status'])assert.equal(p[k],null);assert.equal(p.collected_at,'2026-11-30');assert(p.sources.some(s=>s.endsWith('/LICENSE')));});
test('DBX capabilities retain engine, permissions, external AI and hosting boundaries',()=>{assert.deepEqual(Object.keys(p.features).sort(),c.features.map(f=>f.key).sort());for(const f of Object.values(p.features))assert.equal(f.value,'yes');assert.match(p.free_tier_limits,/各引擎与驱动/);assert.match(p.free_tier_limits,/权限/);assert.match(p.free_tier_limits,/传出的上下文/);assert.match(p.price_summary,/外部 AI API/);for(const doc of ['query-editor','data-grid','table-import','database-export','ai-assistant'])assert(p.sources.includes('https://dbxio.com/en/docs/'+doc));});
test('all DBX Chinese content has English translations',()=>{const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];for(const s of strings(p).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);});

test('DBX records desktop release and locally scoped table defaults',()=>{
  assert.equal(p.latest_release,'v0.6.76');
  assert.equal(p.latest_release_date,'2026-11-28');
  assert.match(p.features.data_edit.note,/重开.*当前客户端.*显式条件/);
  assert.match(en[p.features.data_edit.note], /when reopened.*current client.*explicit filters/);
  assert(p.sources.includes('https://github.com/t8y2/dbx/pull/15772'));
});

test('DBX separates MongoDB document tools from relational import and export', () => {
  assert.match(en[p.features.multi_engine.note], /dedicated MongoDB workspace.*legacy driver may offer fewer/);
  assert.match(en[p.features.import_export.note], /import CSV, JSON, NDJSON and BSON.*not JSON arrays.*indexes/);
  assert(p.sources.includes('https://dbxio.com/en/docs/mongodb'));
});
