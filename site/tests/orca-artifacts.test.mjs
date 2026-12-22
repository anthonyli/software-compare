import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const file = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8');

test('Orca public artifact scope is present in both languages', () => {
  const p = JSON.parse(file('../../categories/ai-agent-workbenches.json')).products.find(x => x.id === 'orca');
  const en = JSON.parse(file('../src/i18n/orca-artifacts-en.json'))[p.free_tier_limits];
  assert.match(p.free_tier_limits, /新配置默认允许发布.*不会自动上传.*不用登录.*30 天内.*不会撤销/);
  assert.match(en, /New profiles.*not uploaded automatically.*without signing in.*within 30 days.*does not revoke/);
  assert.match(file('../src/i18n/index.ts'), /PUBLIC_CONTENT[^\n]+\.\.\.orcaArtifactsEn/);
  assert(p.sources.includes('https://share.orca.dev/'));
});
