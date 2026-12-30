import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const p=JSON.parse(fs.readFileSync(new URL('../../categories/password-managers.json',import.meta.url),'utf8')).products.find(p=>p.id==='passbolt');
const en=JSON.parse(fs.readFileSync(new URL('../src/i18n/passbolt-en.json',import.meta.url),'utf8'));
test('Passbolt 5.19 differentiates passkey beta, MFA, website revocation and mobile security updates',()=>{
 assert.equal(p.latest_release,'5.19.0');
 assert.equal(p.latest_release_date,'2026-12-10 22:08');
 assert.equal(p.features.desktop_app.value,'yes');
 assert.ok(p.platforms.includes('Windows'));
 assert.equal(p.features.passkeys.value,'partial');
 assert.match(p.features.passkeys.note,/CE\/Pro\/Cloud.*Beta.*在线会话.*Chrome\/Edge 129\+.*Firefox 140\+.*不支持离线、导入\/导出.*5\.17/);
 assert.match(en[p.features.passkeys.note],/beta across CE\/Pro\/Cloud.*online session.*No offline use, import\/export.*5\.17 second factor/);
 assert.match(p.features.password_sharing.note,/撤销 Passbolt 内权限不会撤销网站会话或已获得的凭据/);
 assert.match(en[p.features.password_sharing.note],/does not revoke website sessions or already obtained credentials/);
 assert.equal(p.features.emergency_access.value,'partial');
 assert.match(p.features.emergency_access.note,/不等同个人保险库的紧急联系人访问/);
 assert.equal(p.features.breach_monitoring.value,'unknown');
 assert.match(p.free_tier_limits,/2026-12-22.*API 5\.19、Android 3\.5\.0、iOS 3\.5\.0.*并非确认所有用户数据泄露/);
 assert.match(en[p.free_tier_limits],/December 22, 2026.*API 5\.19, Android 3\.5\.0, iOS 3\.5\.0.*does not establish exposure for all users/);
 for(const url of [
  'https://www.passbolt.com/docs/user/basic-features/browser/passkeys-for-websites/',
  'https://www.passbolt.com/incidents/security-bulletin-december-edition',
  'https://www.passbolt.com/docs/user/quickstart/desktop/windows-app/',
  'https://www.passbolt.com/pricing/pro',
  'https://www.passbolt.com/pricing/cloud?term=monthly',
  'https://www.passbolt.com/pricing/cloud?term=yearly'
 ])assert.ok(p.sources.includes(url),url);
});
test('Passbolt distinguishes annual per-user totals, seat minima, free self-hosting and trials',()=>{
 assert.equal(p.pricing_model,'免费增值');
 assert.deepEqual(p.prices.map(({price,period})=>[price,period]),[['免费',null],['58.80','year'],['5.40','month'],['58.80','year'],['96','year']]);
 assert.match(p.price_summary,/自托管 CE 永久免费不限用户.*US\$58\.80\/人\/年.*US\$5\.40\/人\/月.*US\$96\/人\/年/);
 assert.match(p.free_tier_limits,/Business 7 天试用，未核实是否需绑卡.*7 天赎回期后自动删除数据/);
 for(const text of [p.summary,p.price_summary,p.free_tier_limits,p.latest_release_date_note,...p.prices.flatMap(p=>[p.note]).filter(Boolean),...Object.values(p.features).map(f=>f.note).filter(Boolean)]) assert.ok(en[text],text);
});
