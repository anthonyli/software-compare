import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const file = path => fs.readFileSync(new URL(path, import.meta.url),'utf8');
test('AudioMass distinguishes licensing, local project and mixdown',()=>{
 const c=JSON.parse(file('../../categories/audio-editors.json'));
 const en=JSON.parse(file('../src/i18n/audio-editors-en.json'));
 const p=c.products.find(x=>x.id==='audiomass');
 assert.match(en[p.price_summary],/original code only/);
 assert.match(en[p.features.export_formats.note],/WAV or MP3.*editable project/);
 assert.equal(p.features.multitrack.value,'yes');
 assert.equal(p.features.plugins.value,'partial');
 assert(Object.values(en).every(v=>typeof v==='string'));
 assert.match(file('../src/i18n/index.ts'),/PUBLIC_CONTENT[^\n]+\.\.\.audioEditorsEn/);
 for(const s of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(x=>x.note).filter(Boolean)]) assert(en[s],s);
});
