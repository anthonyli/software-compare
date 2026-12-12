import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), 'utf8'));
test('Postico 2 distinguishes direct evaluation, stable macOS support and paid devices', () => {
 const p = read('../../categories/database-clients.json').products.find(p => p.id === 'postico-2');
 const en = read('../src/i18n/database-clients-en.json');
 assert.deepEqual(p.platforms, ['macOS']);
 assert.equal(p.open_source, false);
 assert.match(p.free_tier_limits, /评估不限时，但只供评估.*Mac App Store 版不提供试用/);
 assert.match(en[p.free_tier_limits], /Current stable 2\.3\.5 requires macOS 14; older 2\.2\.3 supports macOS 10\.15/);
 assert.deepEqual(p.prices.map(q=>[q.price,q.currency,q.period]), [['69','USD','lifetime'],['29','USD','lifetime'],['99','USD','lifetime'],['799','USD','lifetime']]);
 assert.equal(p.features.multi_engine.value, 'partial');
 assert.match(en[p.features.data_edit.note], /does not replace a server-side read-only role/);
 assert.match(en[p.features.import_export.note], /empty fields become NULL/);
});
