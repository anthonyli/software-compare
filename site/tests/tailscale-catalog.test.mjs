import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const readText = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const read = p => JSON.parse(readText(p));

test('Tailscale separates the open-source core, closed hosted parts, and per-app routing', () => {
  const p = read('../../categories/vpn-clients.json').products.find(({ id }) => id === 'tailscale');
  const en = read('../src/i18n/catalog-license-notes-en.json');
  assert.equal(p.open_source, false);
  assert.equal(p.source_availability, 'partial');
  assert.match(en[p.license], /BSD-3-Clause.*upstream core/);
  assert.equal(p.features.open_source_client.value, 'partial');
  assert.match(en[p.features.open_source_client.note], /Windows, macOS, and iOS.*proprietary/);
  assert.equal(p.features.split_tunneling.value, 'partial');
  assert.match(en[p.features.split_tunneling.note], /Android 1.70.*include-only.*MDM.*exit node/);
  assert.match(en[p.summary], /NAS.*coordination service is proprietary/);
  assert.ok(p.sources.includes('https://tailscale.com/opensource'));
  assert.ok(p.sources.includes('https://tailscale.com/docs/features/client/android-app-split-tunneling'));
  assert.ok(readText('../src/i18n/index.ts').includes('...catalogLicenseNotesEn'));
});

test('Tailscale price notes distinguish purchased seats from legacy monthly active users', () => {
  const p = read('../../categories/vpn-clients.json').products.find(({ id }) => id === 'tailscale');
  const en = read('../src/i18n/catalog-license-notes-en.json');
  const seats = p.prices.filter(({ plan }) => ['Standard', 'Premium'].includes(plan));
  assert.deepEqual(seats.map(({ price, period }) => [price, period]), [['8', 'month'], ['18', 'month']]);
  for (const { note } of seats) assert.match(en[note], /purchased seat.*vacant/);
  assert.match(en[p.price_summary], /including vacant seats; legacy plans may still bill by monthly active users/);
  assert.match(p.free_tier_limits, /最多 6 用户/);
});

test('Tailscale distinguishes signup trials and published add-on prices from overage enforcement', () => {
  const p = read('../../categories/vpn-clients.json').products.find(({ id }) => id === 'tailscale');
  const en = read('../src/i18n/catalog-license-notes-en.json');
  const extra = p.prices.find(({ plan }) => plan === '额外 tagged resource');
  assert.deepEqual([extra.price, extra.currency, extra.period], ['1', 'USD', 'month']);
  assert.match(p.free_tier_limits, /公共邮箱域.*Personal.*自定义邮箱域.*14 天 Enterprise.*非商用.*Plans.*已有设备仍可连接/);
  assert.match(en[p.free_tier_limits], /14-day Enterprise trial.*choose Personal.*existing devices stay connected/);
  assert.match(en[extra.note], /50 tagged resources.*US\$1.*December 11, 2026.*not being enforced.*purchased add-ons/);
  assert.ok(p.sources.includes('https://tailscale.com/docs/how-to/quickstart'));
});
