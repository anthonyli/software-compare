import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/local-tts-engines.json'),en=read('site/src/i18n/local-tts-engines-en.json'),logos=read('site/src/lib/product-logo-sources.json');
test('local TTS engines distinguish model rights, languages, runtime and commercial use',()=>{
 const [p,k,po,co,q,ct,s,n]=c.products;
 assert.deepEqual(c.products.map(p=>p.id),['piper-tts','kokoro-tts','pocket-tts','cosyvoice','qwen3-tts','coqui-tts-idiap','sherpa-onnx','neutts-mini-1']);
 assert.match(p.license,/GPL-3.0-or-later/);assert.match(p.free_tier_limits,/完整训练及微调链/);assert.equal(p.features.commercial.value,'partial');
 assert.match(k.free_tier_limits,/独立中文 v1.1-zh/);assert.equal(k.features.streaming.value,'partial');
 assert.equal(po.features.chinese.value,'unknown');assert.equal(po.features.cpu.value,'yes');assert.match(po.license,/CC-BY-4.0/);
 assert.match(co.free_tier_limits,/18\+/);assert.equal(co.features.cpu.value,'unknown');
 assert.match(q.free_tier_limits,/CustomVoice 为预设声音/);assert.match(q.free_tier_limits,/Base 才是参考音色模型/);assert.equal(q.features.cpu.value,'unknown');
 assert.match(ct.free_tier_limits,/XTTS-v2.*非商业使用/);assert.equal(ct.features.commercial.value,'partial');
 assert.match(s.free_tier_limits,/不是新的独立音色模型/);assert.match(s.free_tier_limits,/eSpeak/);
 assert.equal(n.open_source,false);assert.equal(n.features.commercial.value,'partial');assert.match(n.license,/NeuTTS Open License 1.1/);assert.match(n.free_tier_limits,/127.8 MB/);assert.match(n.free_tier_limits,/100 万美元/);assert.match(n.free_tier_limits,/NEUTTS_TELEMETRY=0/);assert.match(n.free_tier_limits,/Hugging Face/);
 assert.equal(n.features.preset_voices.value,'yes');
 assert.match(n.features.preset_voices.note,/模型卡列 20 个.*SDK.*22 个.*中文 3 个、日语 2 个/);
 assert.match(en[n.features.preset_voices.note],/model card lists 20.*SDK.*lists 22/);
 assert(n.sources.includes('https://github.com/neuphonic/neutts/blob/main/neutts/voices/VOICES.md'));
 assert.match(c.notes,/只能使用自己或已取得明确合法授权的参考声音/);
 for(const p of c.products){
  assert.deepEqual(Object.keys(p.features),c.features.map(x=>x.key));assert(!logos[p.id]);assert(p.sources.length>=2);
  for(const s of [p.license,p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...Object.values(p.features).map(x=>x.note)].filter(x=>/[\u4e00-\u9fff]/.test(x))){assert.equal(typeof en[s],'string',s);assert.doesNotMatch(en[s],/[\u4e00-\u9fff]/,s);}
 }
});
test('local TTS grouping and bilingual exact product search',async()=>{
 assert.match(fs.readFileSync(new URL('../src/config.ts',import.meta.url),'utf8'),/"transcription-tools", "local-tts-engines", "converters"/);
 assert.match(fs.readFileSync(new URL('../src/pages/c/[slug].astro',import.meta.url),'utf8'),/data-local-tts-engines-notes/);
 const {prepareSearchIndex,searchCatalog}=await import('../src/lib/search.mjs');
 const idx=prepareSearchIndex(c.products.map(p=>({...p,category_name:c.category_name_zh,category_name_en:en[c.category_name_zh],summary_en:en[p.summary]})));
 for(const p of c.products)assert.equal(searchCatalog(idx,p.name)[0].id,p.id);
 for(const q of [c.category_name_zh,en[c.category_name_zh]])assert.deepEqual(searchCatalog(idx,q).map(p=>p.id).sort(),c.products.map(p=>p.id).sort());
});
