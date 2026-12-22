import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url),'utf8'));
test('qpdf keeps PDF structure checks, page operations and content editing separate',()=>{
 const cat=read('../../categories/pdf-tools.json');
 const en=read('../src/i18n/pdf-tools-en.json');
 const p=cat.products.find(x=>x.id==='qpdf');
 assert.equal(p.license,'Apache-2.0');
 assert.deepEqual(Object.values(p.features).map(f=>f.value),['no','no','no','no','yes','no','partial','unknown','yes','yes']);
 assert.match(en[p.features.merge_split.note],/does not preserve document-level features such as bookmarks/);
 assert.match(en[p.free_tier_limits],/Structural checks do not verify rendering.*not secure redaction/);
 for(const s of [p.summary,p.pricing_model,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(x=>x.note)]) assert(en[s],s);
});

test('qpdf translation map is clean and loaded by the site translator',()=>{
 const en=read('../src/i18n/pdf-tools-en.json');
 assert(Object.values(en).every(value=>typeof value==='string'));
 for(const key of ['error','error_code','error_data']) assert.equal(Object.hasOwn(en,key),false);
 const index = fs.readFileSync(new URL('../src/i18n/index.ts',import.meta.url),'utf8');
 assert.match(index,/import pdfToolsEn from "\.\/pdf-tools-en\.json"/);
 assert.match(index,/PUBLIC_CONTENT[^\n]+\.\.\.pdfToolsEn/);
});
