import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Patrol distinguishes local Flutter testing, iOS signing and WebView limits', () => {
  const p = read('../../categories/mobile-app-ui-testing.json').products.find(({ id }) => id === 'patrol');
  const en = read('../src/i18n/public-content-en.json');
  assert.deepEqual(p.platforms, ['macOS']);
  assert.equal(p.license, 'Apache-2.0');
  assert.equal(p.features.ios_device.value, 'yes');
  assert.match(en[p.features.ios_device.note], /signing and provisioning/);
  assert.equal(p.features.hybrid_webview.value, 'partial');
  assert.match(en[p.features.hybrid_webview.note], /iOS WebView.*Android as limited/);
});
