import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = path => JSON.parse(fs.readFileSync(new URL(path, import.meta.url), 'utf8'));

test('rsnapshot distinguishes hard links, SSH sources and backup content verification', () => {
  const cat = read('../../categories/file-backup.json');
  const en = read('../src/i18n/file-backup-en.json');
  const found = cat.products.filter(p => p.id === 'rsnapshot');
  assert.equal(found.length, 1);
  const [p] = found;
  assert.equal(p.license, 'GPL-2.0-or-later');
  assert.deepEqual(Object.values(p.features).map(f=>f.value), ['yes','no','partial','yes','no','no','yes','no']);
  assert.match(en[p.features.backup_snapshots.note], /whole files share hard links.*not block-level deduplication/);
  assert.match(en[p.features.backup_destinations.note], /Pulling source files over SSH does not imply native object-storage/);
  assert.match(en[p.features.backup_verify.note], /not file-by-file content verification/);
  for (const key of [p.summary,p.price_summary,p.free_tier_limits,...Object.values(p.features).map(f=>f.note)]) assert(en[key],key);
});
