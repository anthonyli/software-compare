import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
const read=p=>JSON.parse(readFileSync(new URL('../../'+p,import.meta.url),'utf8'));

test('CleanMyMac historical privacy notice distinguishes customer data from code or installer compromise',()=>{
  const p=read('data.json').categories.find(c=>c.id==='cleaners').products.find(p=>p.id==='cleanmymac');
  const en=read('site/src/i18n/cleanmymac-notice-en.json');
  assert.match(p.summary,/2026-11-30.*部分客户邮箱与 IP/);
  assert.match(p.features.privacy.note,/已遏制事件.*未发现代码或应用被改动.*未发现客户账户数据库、支付或许可系统被访问.*并非所有客户.*不等于安装包被替换/);
  assert.match(p.features.privacy.note,/警惕钓鱼.*未独立验证/);
  assert.match(en[p.summary],/some customer email and IP addresses/);
  assert.match(en[p.features.privacy.note],/no sign that code or apps had been changed.*no evidence.*does not mean every customer was affected/);
  assert.ok(p.sources.includes('https://macpaw.com/news/security-incident-update'));
  assert.equal(p.features.privacy.value,'yes');
  assert.deepEqual(p.prices.map(x=>x.price),['39.95','9.95','119.95']);
});

test('Superwhisper one-time licence is product lifetime, not unlimited automation or perpetual cloud service',()=>{
  const p=read('categories/system-voice-dictation.json').products.find(p=>p.id==='superwhisper');
  const en=read('site/src/i18n/system-voice-dictation-en.json');
  assert.match(p.price_summary,/249\.99 一次性生命周期许可.*非无条件永久服务/);
  assert.match(p.free_tier_limits,/一次性 3,000 词.*永久停运.*正常人机交互使用.*禁止自动化、脚本、批量及无人值守.*不是通用转录\/推理 API.*公平使用及速率限制/);
  assert.match(en[p.price_summary],/product-lifetime licence.*not an unconditional guarantee/);
  assert.match(en[p.free_tier_limits],/normal interactive human use only.*automated, scripted, bulk and unattended.*Fair-use and rate limits/);
  assert.ok(p.sources.includes('https://superwhisper.com/terms'));
  assert.equal(p.features.offline.value,'yes');
  assert.equal(p.features.ai_format.value,'paid');
  assert.deepEqual(p.prices.map(x=>[x.price,x.period]),[['免费',null],['8.49','month'],['84.99','year'],['249.99','one-time']]);
});
