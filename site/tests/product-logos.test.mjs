import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const categoryDir = new URL('categories/', root);
const assetDir = new URL('site/public/product-logos/', root);
const sources = read('site/src/lib/product-logo-sources.json');
const originalPng = read('site/src/lib/product-logo-original-png.json');
const extensionOf = (id) => Object.hasOwn(originalPng, id) ? 'png' : 'webp';

test('product logos map to catalog IDs and bounded local assets with sources', () => {
  const categories = [
    ...read('data.json').categories,
    ...readdirSync(categoryDir).filter((f) => f.endsWith('.json')).map((f) => read(`categories/${f}`)),
  ];
  const ids = new Set(categories.flatMap((c) => c.products.map((p) => p.id)));
  const names = Object.keys(sources);
  assert.deepEqual(readdirSync(assetDir).sort(), names.map((id) => `${id}.${extensionOf(id)}`).sort());
  for (const id of Object.keys(originalPng)) assert.ok(Object.hasOwn(sources, id), id);
  for (const [id, source] of Object.entries(sources)) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(ids.has(id), `Unrecognized product ID: ${id}`);
    const url = new URL(source);
    assert.equal(url.protocol, 'https:');
    assert.ok(!url.username && !url.password);
    const ext = extensionOf(id);
    const data = readFileSync(new URL(`${id}.${ext}`, assetDir));
    if (ext === 'png') {
      assert.ok(data.length >= 45 && data.length <= 50 * 1024, id);
      assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', id);
      assert.equal(data.toString('ascii', 12, 16), 'IHDR', id);
      const width = data.readUInt32BE(16);
      const height = data.readUInt32BE(20);
      assert.ok(width > 0 && height > 0 && width <= 1024 && height <= 1024, id);
      assert.equal(createHash('sha256').update(data).digest('hex'), originalPng[id], id);
      continue;
    }
    assert.ok(data.length >= 20 && data.length <= 24 * 1024, id);
    assert.equal(data.toString('ascii', 0, 4), 'RIFF', id);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', id);
  }
});

test('the eight first-batch RSS readers retain their sourced logos', () => {
  const ids = new Set(read('categories/rss-readers.json').products.map((p) => p.id));
  for (const id of ['capy-reader', 'fluent-reader', 'freshrss', 'miniflux', 'netnewswire', 'newsboat', 'newsflash', 'rss-guard']) {
    assert.ok(ids.has(id) && Object.hasOwn(sources, id), id);
  }
  // Later catalog entries can use the Compare mark fallback until their logos are available.
});

test('the four first-batch browsers have their own sourced logos', () => {
  const ids = new Set(read('categories/browsers.json').products.map((p) => p.id));
  for (const id of ['brave', 'dia', 'ego-lite', 'helium']) {
    assert.ok(ids.has(id) && Object.hasOwn(sources, id), id);
  }
});

test('Ghostty uses the site fallback until a reusable official product mark is confirmed', () => {
  const products = read('categories/terminal-emulators.json').products;
  assert.ok(products.some(p => p.id === 'ghostty'));
  assert.ok(!Object.hasOwn(sources, 'ghostty'));
  assert.ok(!readdirSync(assetDir).some(file => /^ghostty\./.test(file)));
});

test('the 2026-12-17 software batch uses local WebP marks', () => {
  const ids = ["qpdf","offline-gpx","waymarked-trails","onlyswitch","rescuezilla","rnote","silverbullet-server","sqlit-tui","cadquery","brightintosh","meetingbar","gpslogger"];
  for (const id of ids) {
    assert.ok(Object.hasOwn(sources, id), id);
    assert.equal(extensionOf(id), 'webp', id);
    assert.ok(readFileSync(new URL(id + '.webp', assetDir)).length <= 24 * 1024, id);
    const notice = readFileSync(new URL('site/public/licenses/product-logos/' + id + '/ATTRIBUTION.txt', root), 'utf8');
    assert.ok(notice.includes(sources[id]), id);
  }
});

test('FitNotes 2 has a distinct local iOS product logo and media source', () => {
  const ids = read('categories/fitness-training.json').products.map(p => p.id);
  assert.ok(ids.includes('fitnotes-2') && ids.includes('fitnotes'));
  assert.equal(sources['fitnotes-2'], 'https://impresskit.net/file-download/6e00fb32-23f2-4979-8b09-3cd13121466a');
  assert.notEqual(sources['fitnotes'], sources['fitnotes-2']);
  const logo = readFileSync(new URL('fitnotes-2.webp', assetDir));
  assert.equal(createHash('sha256').update(logo).digest('hex'), '2e21c77466e4e59987d8ee236d581c41f732493d1bc1e08b101820b702591287');
  const notice = readFileSync(new URL('site/public/licenses/product-logos/fitnotes-2.txt', root), 'utf8');
  assert.ok(notice.includes(sources['fitnotes-2']));
});

 test('Kimai uses the official CC BY-SA product mark with the public attribution notice', () => {
  assert.ok(read('categories/time-tracking-tools.json').products.some(p => p.id === 'kimai'));
  assert.equal(sources.kimai, 'https://raw.githubusercontent.com/kimai/images/main/logo-transparent.png');
  assert.equal(extensionOf('kimai'), 'webp');
  const logo = readFileSync(new URL('kimai.webp', assetDir));
  assert.equal(createHash('sha256').update(logo).digest('hex'), 'd8911c4b0a771754aa2bb581f102f2eea0211ee31555f2628e8a684cfa930ea6');
  const notice = readFileSync(new URL('site/public/licenses/product-logos/kimai.txt', root), 'utf8');
  for (const value of [sources.kimai, 'https://creativecommons.org/licenses/by-sa/4.0/', 'https://www.kimai.org/en/trademark-policy.html', 'no crop, recolor', 'same CC BY-SA 4.0 license']) assert.ok(notice.includes(value), value);
});
