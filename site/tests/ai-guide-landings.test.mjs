import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../worker/index.js';

test('guide referrals accept localized paths and exclude queries and fragments', async () => {
  const origin = 'http://localhost';
  const recorded = [];
  const env = {
    COOKIE_SECRET: crypto.randomUUID(),
    DB: {
      batch: async () => [{}, { results: [{ hits: 1 }] }],
      prepare: () => ({
        bind: (...args) => ({ run: async () => recorded.push(args[2]) }),
      }),
    },
  };
  const visit = landing => worker.fetch(new Request(origin + '/api/ai-visits', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: crypto.randomUUID(), source: 'chatgpt', landing, actions: [] }),
  }), env);
  const paths = ['/free-alternatives/', '/en/free-alternatives/', '/guides/free-pdf-alternatives/', '/en/guides/video-to-gif-or-mp3/'];
  for (const path of paths) assert.equal((await visit(path)).status, 204);
  for (const path of ['/en/free-alternatives/?q=foo', '/en/guides/free-pdf-alternatives/#task-1', '/en/search/']) {
    assert.equal((await visit(path)).status, 400);
  }
  assert.deepEqual(recorded, paths);
});
