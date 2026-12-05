import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import content from '../src/i18n/content-en.json' with { type: 'json' };
import pub from '../src/i18n/public-content-en.json' with { type: 'json' };

const bundled = await build({
  entryPoints: [new URL('../src/i18n/catalog-en.ts', import.meta.url).pathname],
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
});
const { repairCatalogEnglish, presentCatalog } = await import(
  'data:text/javascript;base64,' + Buffer.from(bundled.outputFiles[0].text).toString('base64')
);

test('glued catalog English regains spaces and fullwidth punctuation', () => {
  assert.equal(
    repairCatalogEnglish('Individual（first yearpromotion，annual, equivalent to）'),
    'Individual (first year promotion, annual, equivalent to)',
  );
  assert.equal(repairCatalogEnglish('Pro（personalannual）'), 'Pro (personal annual)');
  assert.equal(repairCatalogEnglish('Annualsubscription（8GB official cloud）'), 'Annual subscription (8GB official cloud)');
  assert.equal(repairCatalogEnglish('Self-hostedserver'), 'Self-hosted server');
  assert.equal(
    repairCatalogEnglish('Completely free command linepasswordmanager，based on Git + GPG。'),
    'Completely free command line password manager, based on Git + GPG.',
  );
  assert.equal(repairCatalogEnglish('Pass Plus（first yearpromotion）'), 'Pass Plus (first year promotion)');
});

test('reviewed English, versions, urls and real words stay intact', () => {
  for (const value of [
    'Billed annually',
    'Free for personal use',
    'https://1password.com/pricing/personal',
    'v0.51.1 and kitty.conf and US$9.99 and GPL-3.0-or-later',
    'self-hostable building international information application',
    'ego(lite) and declarative .slint',
    'A full-featured commercial password manager with a trial but no long-term free tier; personal and family plans are billed annually.',
  ]) assert.equal(repairCatalogEnglish(value), value);
  for (const value of Object.values(pub)) assert.equal(repairCatalogEnglish(value), value);
});

test('missing and mixed catalog facts fail closed to the Chinese source', () => {
  const missing = presentCatalog('无长期免费计划，仅 14 天试用');
  assert.equal(missing.original, true);
  assert.equal(missing.text, '无长期免费计划，仅 14 天试用');
  const mixed = presentCatalog('按年计费，5 个席位，每用户 1GB', '按年计费，5 seats per user');
  assert.equal(mixed.original, true);
  assert.equal(mixed.text, '按年计费，5 个席位，每用户 1GB');
  const plan = presentCatalog('Individual（首年促销，年付折合）');
  assert.equal(plan.original, false);
  assert.equal(plan.text, 'Individual (first year promotion, annual, equivalent to)');
  assert.equal(presentCatalog('按年计费').text, 'Billed annually');
});

test('clean ASCII catalog sentences are not rewritten except known joins', () => {
  let unexpected = 0;
  for (const value of Object.values(content)) {
    if (/[\u4e00-\u9fff（），。；：、]/.test(value)) continue;
    const repaired = repairCatalogEnglish(value);
    if (repaired === value) continue;
    assert.doesNotMatch(repaired, /yearpromotion|personalannual|passwordmanager/);
    if (/\b(in formation|app lication|host able)\b/.test(repaired)) unexpected++;
  }
  assert.equal(unexpected, 0);
});
