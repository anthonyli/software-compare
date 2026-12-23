import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));
const catalog = read('../../categories/api-clients.json');
const en = read('../src/i18n/api-terminal-clients-en.json');
const get = id => catalog.products.find(product => product.id === id);

test('terminal API clients retain license, stable/beta, and request collection boundaries', () => {
  for (const [id, license, cli, collections] of [
    ['posting', 'Apache-2.0', 'partial', 'yes'],
    ['xh', 'MIT', 'yes', 'no'],
    ['httpie-cli', 'BSD-3-Clause', 'yes', 'no'],
  ]) {
    const p = get(id);
    assert(p);
    assert.equal(p.license, license);
    assert.equal(p.open_source, true);
    assert.equal(p.pricing_model, '完全免费');
    assert.equal(p.features.rest.value, 'yes');
    assert.equal(p.features.graphql.value, 'partial');
    assert.equal(p.features.cli.value, cli);
    assert.equal(p.features.collections.value, collections);
    assert.equal(p.verified_at, '2026-12-24');
    assert.equal(p.collected_at, '2026-12-24');
    assert.equal(p.github_stars, null);
    assert(p.sources.length >= 4);
    for (const s of [p.summary, p.price_summary, p.free_tier_limits, ...Object.values(p.features).map(f => f.note ?? '')]) {
      if (/[\u4e00-\u9fff]/.test(s)) assert(en[s], s);
    }
  }
  assert.match(get('posting').free_tier_limits, /Posting 3 beta/);
  assert.match(get('posting').free_tier_limits, /不会执行旧 Python 脚本/);
  assert.equal(get('posting').latest_release, '2.11.2');
  assert.match(get('xh').free_tier_limits, /默认 HTTP/);
  assert.match(get('xh').free_tier_limits, /--offline 仅构造请求而不发送/);
  assert.match(get('httpie-cli').free_tier_limits, /明文保存认证/);
  assert.equal(get('httpie-desktop').open_source, false);
  assert.equal(get('hurl').features.collections.value, 'partial');
  assert.match(fs.readFileSync(new URL('../src/i18n/index.ts', import.meta.url),'utf8'), /\.\.\.apiTerminalClientsEn/);
});
