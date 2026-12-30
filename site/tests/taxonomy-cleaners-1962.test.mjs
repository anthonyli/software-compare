import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const cats=[...read('data.json').categories,...fs.readdirSync(new URL('../../categories/',import.meta.url)).filter(p=>p.endsWith('.json')).map(p=>read('categories/'+p))];
const old=read('docs/research/taxonomy-1962/cleaners.json');
const slugs=new Map(cats.map(c=>[c.category_slug||c.id,c]));
const routes={'dua-cli':'disk-space-analyzers',windirstat:'disk-space-analyzers',ncdu:'disk-space-analyzers',gdu:'disk-space-analyzers',czkawka:'duplicate-file-finders',dupeguru:'duplicate-file-finders',fclones:'duplicate-file-finders'};
test('cleaners consolidation retains old evidence and canonical product IDs',()=>{
 assert.deepEqual(old.products.map(p=>p.id).sort(),Object.keys(routes).sort());
 assert.equal(slugs.get('cleaners').products.length,16);
 for(const [id,slug] of Object.entries(routes)) {
  const matches=cats.filter(c=>c.products.some(p=>p.id===id));assert.deepEqual(matches.map(c=>c.category_slug||c.id),[slug]);
  const original=old.products.find(p=>p.id===id);assert.equal(Object.keys(original.features).length,9);assert(original.sources.length);
 }
 const gd=slugs.get('disk-space-analyzers').products.find(p=>p.id==='gdu'),fc=slugs.get('duplicate-file-finders').products.find(p=>p.id==='fclones');
 assert.equal(gd.latest_release,'6.0.0');assert.equal(gd.features.duplicate_detection.value,'no');assert.match(gd.features.manual_delete.note,/禁用删除/);
 assert.equal(fc.latest_release,'0.35.0');assert.match(fc.features.content.note,/没有逐字节比较/);assert.equal(fc.features.recoverable.value,'partial');
});
