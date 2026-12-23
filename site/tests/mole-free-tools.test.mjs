import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('Mole distinguishes CLI, free viewing, paid actions, and Windows registry leftovers', () => {
  const mole = read('../../data.json').categories.flatMap(c => c.products).find(p => p.id === 'mole');
  const en = {...read('../src/i18n/public-content-en.json'),...read('../src/i18n/mole-pricing-en.json')};
  assert.deepEqual(mole.prices.map(p => p.price), ['免费', '19', '19','29']);
  assert.match(en[mole.price_summary], /single-platform licenses are not interchangeable.*\$29.*three computers/);
  assert.match(en[mole.free_tier_limits], /free scans and access to Analyze.*Status.*two actual runs.*license from first use.*do not expire by time.*does not imply unlimited deletion/);
  assert.equal(mole.features.registry.value, 'partial');
  assert.match(en[mole.features.registry.note], /leftover registry keys.*backs them up first.*not a general-purpose registry cleaner/);
  assert.match(en[mole.features.uninstall_leftovers.note], /own uninstaller.*personal data unselected by default/);
  assert(mole.sources.includes('https://mole.fit/pricing.md'));
  assert(mole.sources.includes('https://mole.fit/windows'));
  assert.equal(mole.verified_at,'2026-12-24');
  assert.match(en[mole.prices[3].note], /three computers total across Mac and Windows/);
  assert.match(en[mole.free_tier_limits], /turning them off requires none/);
  assert.match(en[mole.free_tier_limits], /older terms describe single-platform licensing only/);
  assert(mole.sources.includes('https://mole.fit/terms'));
  const source=readFileSync(new URL('../src/lib/display.ts',import.meta.url),'utf8');
  const leak=source.slice(source.indexOf('const LEAK ='),source.indexOf('export const PRICE_CAVEAT'));
  const fn=source.slice(source.indexOf('export function cleanPublicText'),source.indexOf('export function parseCurrency')).replace('export function','function').replace('(input: string | null | undefined): string','(input)');
  const clean=new Function(leak+fn+';return cleanPublicText;')();
  for(const raw of [mole.summary,mole.price_summary,mole.free_tier_limits,...mole.prices.slice(1).map(p=>p.note)]){const key=clean(raw);assert(key);assert(en[key],key);}
});

test('Mole labels CLI and desktop releases separately, and qualifies Mac menu tools', () => {
  const mole = read('../../data.json').categories.flatMap(c => c.products).find(p => p.id === 'mole');
  const en = {...read('../src/i18n/public-content-en.json'),...read('../src/i18n/mole-pricing-en.json')};
  assert.equal(mole.release_source, 'catalog');
  assert.equal(mole.latest_release, '1.76.0');
  assert.equal(mole.latest_release_date, '2026-12-05 18:17');
  assert.match(mole.latest_release_date_note, /macOS 1\.76\.0、Windows 1\.48\.0、Linux 0\.9\.0/);
  assert.match(en[mole.latest_release_date_note], /Mac stable 1\.22\.0.*1\.23\.0 in preview.*Windows stable 0\.25\.0/);
  assert.match(en[mole.summary], /closed MacBook overheats.*only on supported Macs/);
});
