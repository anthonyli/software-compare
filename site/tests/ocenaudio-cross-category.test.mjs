import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const load=s=>JSON.parse(fs.readFileSync(new URL('../../categories/'+s+'.json',import.meta.url))).products.find(p=>p.id==='ocenaudio');
const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/audio-recorders-en.json',import.meta.url)));
test('ocenaudio version, free download and unverified license are consistent in both categories',()=>{
 const [e,r]=['audio-editors','audio-recorders'].map(load);
 for(const k of ['license','open_source','pricing_model','price_summary','prices','free_tier_limits','latest_release','latest_release_date','latest_release_date_note','maintenance_status','verified_at'])assert.deepEqual(e[k],r[k],k);
 assert.equal(e.open_source,false);assert.equal(e.latest_release,'3.22.5');assert.equal(e.latest_release_date,null);
 assert.match(e.price_summary,/免费.*自愿捐赠.*未核实/);
 assert.match(e.free_tier_limits,/macOS 14\.4\+.*10\.14\+/);assert.match(e.free_tier_limits,/3\.22\.4.*安全问题/);assert.match(e.free_tier_limits,/不把桌面应用等同于全功能离线/);
 assert.notEqual(e.pricing_model,'完全免费');
 for(const p of [e,r])for(const url of ['https://www.ocenaudio.com/download','https://www.ocenaudio.com/changelog','https://www.ocenaudio.com/en/donate'])assert.ok(p.sources.includes(url));
 for(const k of [e.license,e.pricing_model,e.price_summary,e.free_tier_limits,e.latest_release_date_note,e.prices[0].plan,e.prices[0].note,e.summary]){assert.equal(typeof en[k],'string',k);assert.doesNotMatch(en[k],/[\u4e00-\u9fff]/,k);}
 assert.equal(e.features.multitrack.value,'unknown');assert.equal(e.features.spectral.value,'unknown');assert.equal(r.features.app_audio.value,'unknown');
});
