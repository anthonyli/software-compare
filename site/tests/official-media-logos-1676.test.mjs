// SPDX-License-Identifier: Apache-2.0
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../../' + path, import.meta.url));
const rows = [
  [
    "appointment-scheduling-tools",
    "cal-com",
    "https://cal.com/landing/brand/cal-com-brand-assets.zip",
    "25cebbcd9b4171ca3b0b492b55b62b7b3e5d0868dbe4e46323d21a223c02a0d9",
    96,
    96
  ],
  [
    "api-mocking-tools",
    "mockoon",
    "https://mockoon.com/images/logo-eyes.png?download=true",
    "b80e4dcd29f45646348680f42469fc4d37cd7e4e9605500735ecf48b8148f30a",
    96,
    46
  ],
  [
    "ai-agent-observability",
    "langfuse",
    "https://langfuse.com/brand-assets/icon/color/langfuse-icon.png",
    "482b5b14640c1863d6bd4c34e526cad393c58d75d12098a6dee8275e31b8f0dc",
    96,
    96
  ],
  [
    "error-tracking",
    "sentry",
    "https://sentry.io/branding/",
    "896c33f57e6e25f3fc9356a9bc4460c4d8ac1b9e2572400773763b1a41379317",
    96,
    88
  ],
  [
    "task-management-tools",
    "things-3",
    "https://static.culturedcode.com/things/presskit/things-presskit-20251120.zip",
    "90926395dbafbff9447b529c8fe108c9b2bf183ab857d40b887d6df5281a83d9",
    96,
    96
  ],
  [
    "managed-code-sandboxes",
    "e2b",
    "https://e2b.dev/brand/e2b-symbol-black-s.png",
    "699f5272490a14927863770aa8cdf739a2390ba6726e3ca2355a50c94b9ba62c",
    64,
    60
  ],
  [
    "managed-code-sandboxes",
    "daytona",
    "https://framerusercontent.com/images/k2z1jCEWqymEd7reVoRseEVMFHU.svg?height=512&width=512",
    "c39f67e30466dc2a847dcbd9400a665486dfb160567609377081e1d8a7638fbc",
    96,
    96
  ],
  [
    "mind-mapping-tools",
    "mindnode",
    "https://cdn.sanity.io/files/rcrh40p3/production/21cdd49b00df3b1c57217afa40f29d6d8af6bf1d.zip",
    "ee645fe8229e094479f518e9e9d999c58f933c98ec0f5827c70616ebce5e621a",
    96,
    96
  ],
  [
    "habit-tracking-tools",
    "streaks",
    "https://streaks.app/press/streaks-press-kit/icon/icon-128.png",
    "67451d9173f6f75182ae657eb1a1dbb84b0cf78802cff2c9b49d087630dd27f1",
    96,
    96
  ],
  [
    "email-clients",
    "spark-mail",
    "https://drive.google.com/file/d/1-DCGI-t0NvJXDEx9gOw8ZSzu_xO7NVIe/view",
    "3f68d5a63ac295ef2e51c3a1b156a9b74a86806f7dc472be9324d82a58c221f4",
    96,
    96
  ],
  [
    "mac-keep-awake",
    "lungo",
    "https://raw.githubusercontent.com/sindresorhus/sindresorhus.github.com/817b8b3271e9cbc40750515d921a79f1529b22a7/content/apps/lungo/icon.png",
    "aa76a7ef1dcebde09127eb84c0e05f94d08e604178dce5d27bc3462f31d4e29e",
    96,
    96
  ],
  [
    "feature-flag-platforms",
    "launchdarkly",
    "https://launchdarkly.com/resources/LaunchDarkly-Brand-Assets.zip",
    "236d3535b56866aac55dc97b40946d901b1eb77e7795f28654057b23613026bb",
    96,
    96
  ]
];

test('twelve media-kit logos are exact local product assets with source mappings', () => {
  const manifest = JSON.parse(read('site/src/lib/product-logo-sources.json'));
  for (const [category, id, url, sha] of rows) {
    const products = JSON.parse(read('categories/' + category + '.json')).products;
    assert.ok(products.some(product => product.id === id), id);
    assert.equal(manifest[id], url, id);
    const data = read('site/public/product-logos/' + id + '.webp');
    assert.equal(createHash('sha256').update(data).digest('hex'), sha, id);
  }
  assert.equal(createHash('sha256').update(read('site/public/legal/product-logo-sindre-sorhus-mit.txt')).digest('hex'),
    '5c932d88256b4ab958f64a856fa48e8bd1f55bc1d96b8149c65689e0c61789d3');
});
