import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
test('TRAE scopes the Linux download to international TraeCode, not TraeWork', () => {
  const trae = read('../../categories/ai-coding.json').products.find(p => p.id === 'trae');
  const translations = read('../src/i18n/public-content-en.json');
  assert.deepEqual(trae.platforms, ['Windows', 'macOS', 'Linux']);
  assert.match(trae.summary, /TraeCode 与 TraeWork，TraeCode 提供 Linux 下载.*中国站.*Agent 和 IDE 模式/);
  assert.match(translations[trae.summary], /TraeCode and TraeWork separately.*Linux download for TraeCode.*mainland China site.*Agent and IDE modes/);
  assert(trae.sources.includes('https://www.trae.ai/download'));
  assert(trae.sources.includes('https://docs.trae.cn/ide_traework-to-traecode-data-migration'));
});
