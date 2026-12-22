import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const { products } = JSON.parse(read('../../categories/ai-agent-workbenches.json'));
const dict = JSON.parse(read('../src/i18n/paradev-cloud-en.json'));
const paradev = products.find(p => p.id === 'paradev');

test('Paradev separates hosted CPU/RAM usage from remote access and model billing', () => {
 const remote = paradev.features.workbench_owned_remote;
 const cloud = paradev.features.workbench_managed_compute;
 assert.equal(remote.value, 'paid');
 assert.equal(cloud.value, 'paid');
 assert.match(remote.note, /Pro 或以上.*中继.*x64 或 arm64 Linux.*服务器费用自付/);
 assert.match(cloud.note, /1,200 \/ 4,000 GB·小时.*8 GB.*150 \/ 500.*16 GB.*75 \/ 250/);
 assert.match(cloud.note, /停止或休眠不计.*0\.06 美元.*达到使用上限/);
 assert.match(paradev.price_summary, /模型用量由自己的服务商计费/);
 assert.match(dict[remote.note], /relay.*terminal and port traffic.*server bill is separate/);
 assert.match(dict[cloud.note], /150 \/ 500 hours.*75 \/ 250.*\$0\.06 per GB-hour/);
 assert.match(read('../src/i18n/index.ts'), /\.\.\.paradevCloudEn/);
 assert.ok(paradev.sources.includes('https://docs.paradev.com/bring-your-own-cloud'));
});
