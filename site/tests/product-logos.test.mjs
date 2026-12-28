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


test('2026-12-28 fourth batch retains twelve exact official product assets and notices', () => {
  const rows = [
  [
    "sanity",
    "https://github.com/sanity-io/logos/blob/ef3f2bd6fab22ae243b20623716add4e422fd56a/packages/logos/src/sanityMonogram.tsx",
    "8f387cdbbe4340491109d95fb9f9ceb8bc3170f3ec4dcb985d731b71bfa3965e",
    "webp"
  ],
  [
    "deno",
    "https://deno.com/logos/deno_assets.zip",
    "7fb93c72a55d4c60aa671ba77b20604d8011d4a5a6cb0663eba1e567271b95df",
    "webp"
  ],
  [
    "traefik-proxy",
    "https://raw.githubusercontent.com/traefik/traefik/b66bd2d9997f3e101644213552880acd6442bf78/docs/content/assets/img/traefik.logo.png",
    "a536a392d365fe0fb32d3b3548432826082ff124b7ba4cb2bf9d9ed52857e6bf",
    "webp"
  ],
  [
    "woodpecker-ci",
    "https://raw.githubusercontent.com/woodpecker-ci/woodpecker/6630a881ef901a954bc9f0349dd85f3df69e1f43/docs/static/img/logo.svg",
    "85c973b9e0368b5ceb3b2f2331cbe695274ff5e6944bc9d37b0cbd4764d6fde5",
    "webp"
  ],
  [
    "strapi",
    "https://files.super.so/e7c0f16c-8bd3-4c76-8075-4c86f986e1b2/files/bda71463-8d27-4ebb-8b88-7a214176bdf5.zip",
    "b41470fd19ce965c740b8a995996950145abe1a8ba94115a3e6b8f622ee4fc2b",
    "webp"
  ],
  [
    "electerm",
    "https://raw.githubusercontent.com/electerm/electerm-resource/669f52612b11163af3d954c967ceaaeb19c58e78/build-res/appx/Square150x150Logo.png",
    "9248f8c4bbc0bcb65d7183125e43ea3a6cc1842cd3cc6ef11ddb8ae4b278cfd9",
    "webp"
  ],
  [
    "pulp",
    "https://raw.githubusercontent.com/pulp/governance/cfa4db25d2f847e1b6a8675ee4e02f5b255e19c3/branding/logo/pulp_logo_icon.svg",
    "4526a7e92cf19c17524e1babceb1922d402d73bccbf0e9a89a09efeae07f543b",
    "webp"
  ],
  [
    "metabase",
    "https://www.metabase.com/images/brand/metabase-logo.svg",
    "6063278395ace104c98cec5d5223835a4885d8c22dc366c975b50325dcdc2578",
    "webp"
  ],
  [
    "kestra",
    "https://kestra.io/kestra-logo-kit.zip",
    "b087cf51eb2f11157da5d7c3ada1b7157ca7bef5c42c99fba7d45f0f8239b6a7",
    "webp"
  ],
  [
    "pdm",
    "https://raw.githubusercontent.com/pdm-project/pdm/222ed8a3f8cc1a4d67b97ad76309c8da5f131c13/docs/assets/logo.svg",
    "e9c666a83e7d2e490f4bf9ec56d037e8ab57ec418f9bbeeba749c6b1ea6baa06",
    "webp"
  ],
  [
    "locust",
    "https://raw.githubusercontent.com/locustio/locust/0d645ffb18b0dc98dff9a520b70d417f3bc5fe9e/locust/webui/public/assets/favicon-light.png",
    "55d1b6199c9e4c238c2fbc5f89ebeea413f8121987a14aa5542c3eb57aa4bf15",
    "png"
  ],
  [
    "cmake",
    "https://raw.githubusercontent.com/Kitware/CMake/d03d3633f1e79661c875880f30629a3b62742057/Utilities/Release/CMakeLogo.ico",
    "7bdd5c6a021dc443731e35362da6e2eb4aaf054f918d8eeac4d8cf0552928d55",
    "webp"
  ]
];
  for (const [id, source, digest, ext] of rows) {
    assert.equal(sources[id], source, id);
    assert.equal(extensionOf(id), ext, id);
    const data = readFileSync(new URL(id + '.' + ext, assetDir));
    assert.equal(createHash('sha256').update(data).digest('hex'), digest, id);
    const notice = readFileSync(new URL('site/public/licenses/product-logos/' + id + '.txt', root), 'utf8');
    assert.ok(notice.includes(source) && notice.includes(digest), id);
  }
  for (const id of ['victoriametrics','ranger']) assert.ok(!Object.hasOwn(sources,id), id);
});
