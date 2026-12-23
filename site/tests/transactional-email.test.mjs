import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url),'utf8'));
const c=read('categories/transactional-email.json'),en={...read('site/src/i18n/content-en.json'),...read('site/src/i18n/mail-services-en.json')};
const p=Object.fromEntries(c.products.map(p=>[p.id,p]));
test('transactional email has nine sourced, explicitly scoped email services',()=>{assert.equal(c.products.length,9);assert.equal(c.features.length,6);for(const x of c.products){assert.equal(x.prices[0].price,x.id==='amazon-ses'?'0.16':'0');assert.equal(x.collected_at,['mailgun','mailtrap-live-sending'].includes(x.id)?'2026-12-24':x.id==='sendgrid'?'2026-11-17':'2026-11-16');assert.deepEqual(Object.keys(x.features).sort(),c.features.map(f=>f.key).sort());assert.match(x.free_tier_limits,/大陆开户资格.*未核实/);assert(x.sources.length>=2);}});
test('Resend quotas, production and terms preserve important distinctions',()=>{assert.match(p.resend.features.quota.note,/3,000.*UTC.*100.*To \/ CC \/ BCC/);assert.match(p.resend.features.domains.note,/3 个.*共享/);assert.match(p.resend.features.overflow.note,/429.*不排队或重试/);assert.equal(p.resend.features.approval.value,'yes');assert.match(p.resend.free_tier_limits,/超额转付费.*0.08%.*4%/);});
test('MailerSend approval and card requirements do not inherit sandbox promises',()=>{assert.equal(p.mailersend.features.cardless.value,'no');assert.equal(p.mailersend.features.approval.value,'no');assert.match(p.mailersend.features.quota.note,/30 天 500.*每日 100.*100 次 API/);assert.match(p.mailersend.features.overflow.note,/不允许超额付费量/);});
test('Brevo daily quota, queue, branding and inactivity stay bounded',()=>{assert.match(p.brevo.features.quota.note,/300.*不结转.*不是固定/);assert.match(p.brevo.features.overflow.note,/1,000.*再超出不投递/);assert.match(p.brevo.free_tier_limits,/4 个月.*自动事务邮件.*活跃/);assert.equal(p.brevo.features.cardless.value,'yes');assert.equal(p.brevo.features.approval.value,'unknown');});
test('every Chinese transactional email string has English coverage',()=>{const strings=v=>typeof v==='string'?[v]:v&&typeof v==='object'?Object.values(v).flatMap(strings):[];for(const s of strings(c).filter(s=>/[\u4e00-\u9fff]/.test(s)))assert(en[s],s);});

test('all 54 rendered feature notes retain English after the real public-text cleaner',async()=>{
 const {build}=await import('esbuild');
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 let count=0;
 for(const product of c.products)for(const feature of Object.values(product.features)){
  const note=cleanPublicText(feature.note);assert(note,product.id);assert.equal(note,feature.note,`${product.id}: feature policy must not disappear`);
  assert(en[note],`${product.id}: ${note}`);assert.doesNotMatch(en[note],/[\u4e00-\u9fff]/);count++;
 }
 assert.equal(count,54);
});

test('cleaned summaries, free limits and price notes preserve facts and translations',async()=>{
 const {build}=await import('esbuild');
 const result=await build({entryPoints:[new URL('../src/lib/display.ts',import.meta.url).pathname],bundle:true,platform:'node',format:'esm',write:false});
 const {cleanPublicText}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 for(const product of c.products)for(const raw of [product.summary,product.price_summary,product.free_tier_limits,...product.prices.flatMap(p=>[p.plan,p.note])]){
  const cleaned=cleanPublicText(raw);assert.equal(cleaned,raw,`${product.id}: public facts must not disappear`);
  if(/[\u4e00-\u9fff]/.test(cleaned)){assert(en[cleaned],`${product.id}: ${cleaned}`);assert.doesNotMatch(en[cleaned],/[\u4e00-\u9fff]/);}
 }
});

test('SMTP2GO separates hourly verification, daily queueing and monthly rejection',()=>{const s=p.smtp2go;assert.equal(s.features.approval.value,'no');assert.equal(s.features.cardless.value,'yes');assert.match(s.features.quota.note,/1,000.*200.*25.*保留日限/);assert.match(s.features.domains.note,/5 个.*合计.*3 个 CNAME.*DMARC/);assert.match(s.features.overflow.note,/每日.*排队.*每月.*拒收.*不排队到下月/);assert.match(s.free_tier_limits,/过去 5 天/);assert.match(s.features.approval.note,/短信及邮箱验证/);});

test('Postmark distinguishes approval scope, account allowance and unknown overage mechanics',()=>{const x=p.postmark;assert.equal(x.features.approval.value,'no');assert.equal(x.features.cardless.value,'yes');assert.match(x.features.quota.note,/每账户每月 100.*没有独立每日.*Sandbox.*CC\/BCC/);assert.match(x.features.domains.note,/10 个.*共享账户/);assert.match(x.features.approval.note,/账户已添加且验证的自有域名.*链接追踪/);assert.match(x.features.overflow.note,/不允许超额.*未核实.*不能承诺/);assert.match(x.free_tier_limits,/未用额度不结转.*不承诺无限制生产商用/);});

test('SES distinguishes temporary credits, default pricing and regional sandbox',()=>{const x=p['amazon-ses'];assert.equal(x.features.approval.value,'no');assert.equal(x.features.cardless.value,'partial');assert.match(x.features.quota.note,/2026-07-21.*3,000.*100.*6 个月/);assert.match(x.features.approval.note,/区域.*200.*24.*1 封.*不是免费额度/);assert.match(x.prices[0].note,/Essentials.*0.16.*0.10.*0.12/);assert.match(x.features.overflow.note,/Free.*暂停.*Paid.*收费/);});

test('Mailgun Free account and authorized recipient restrictions are not conflated',()=>{
 const x=p.mailgun; assert.equal(x.features.cardless.value,'partial');assert.equal(x.features.approval.value,'partial');assert.equal(x.features.domains.value,'partial');
 assert.match(x.features.quota.note,/100 封\/日/);assert.match(x.free_tier_limits,/沙盒最多 5 个.*不能承诺免卡生产发送/);
 assert.match(x.free_tier_limits,/邮箱和手机.*商业核验/);assert.equal(x.prices[1].price,'15');assert.match(x.prices[1].note,/10,000.*1.80/);
 assert.equal(x.verified_at,'2026-12-24');
});
test('Mailtrap Live Sending excludes sandbox, shares sends and receives, and needs compliance',()=>{
 const x=p['mailtrap-live-sending'];assert.equal(x.features.cardless.value,'yes');assert.equal(x.features.approval.value,'no');
 assert.match(x.features.quota.note,/4,000.*150.*收发共享/);
 assert.match(x.free_tier_limits,/日志及发送邮件正文保留 3 日/);
 assert.match(x.free_tier_limits,/Sandbox 免费每月 50 封测试邮件，不能当作生产额度/);
 assert.match(x.features.overflow.note,/535 5.7.0.*下账期/);
 assert.equal(x.prices[2].period,'year');assert.equal(x.prices[2].price,'144');assert.equal(x.verified_at,'2026-12-24');
});
