import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('XDM stable details distinguish desktop torrents from old settings migration', () => {
  const xdm=read('../../categories/downloaders.json').products.find(p=>p.id==='xdm');
  const en=read('../src/i18n/public-content-en.json');
  assert.equal(xdm.latest_release,'9.0.12');
  assert.equal(xdm.features.bittorrent.value,'yes');
  assert.match(en[xdm.features.bittorrent.note], /torrent files and magnet links.*file selection.*share ratio or time limit/);
  assert.match(en[xdm.free_tier_limits], /XDM 8 to XDM 9 does not migrate old settings or the download list/);
  assert(xdm.sources.includes('https://github.com/subhra74/xdm/releases/tag/9.0.12'));
});
