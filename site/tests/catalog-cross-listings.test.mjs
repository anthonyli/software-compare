import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../../', import.meta.url);
const read = p => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8'));
const categories = [...read('data.json').categories, ...fs.readdirSync(new URL('categories/', root)).filter(p => p.endsWith('.json')).map(p => read('categories/' + p))];
const rules = read('docs/catalog-cross-listings.json');

// Match on the stable, vote/Logo-sharing product ID, not names, URLs or repository.
// This makes a legitimate new placement possible by recording *why* it helps a different decision.
function crossListingProblems(catalog, documented) {
  const placements = new Map();
  for (const c of catalog) {
    const slug = c.category_slug || c.id;
    for (const p of c.products) {
      if (!placements.has(p.id)) placements.set(p.id, new Set());
      placements.get(p.id).add(slug);
    }
  }
  const problems = [];
  for (const [id, slugs] of placements) {
    if (slugs.size < 2) continue;
    const reasons = documented[id];
    if (!Object.hasOwn(documented, id) || !reasons || typeof reasons !== 'object' || Array.isArray(reasons)) {
      problems.push(`${id}: missing cross-listing rationale for ${[...slugs].sort().join(', ')}`);
      continue;
    }
    const seen = new Set();
    for (const slug of slugs) {
      const reason = reasons[slug];
      if (!Object.hasOwn(reasons, slug) || typeof reason !== 'string' || !reason.trim()) {
        problems.push(`${id}: missing rationale for ${slug}`);
      } else if (seen.has(reason.trim())) {
        problems.push(`${id}: rationale for ${slug} repeats another placement`);
      } else {
        seen.add(reason.trim());
      }
    }
    for (const slug of Object.keys(reasons)) if (!slugs.has(slug)) problems.push(`${id}: stale rationale for ${slug}`);
  }
  for (const id of Object.keys(documented)) {
    if ((placements.get(id)?.size ?? 0) < 2) problems.push(`${id}: stale cross-listing rationale; product is absent or has one category`);
  }
  return problems.sort();
}

test('every cross-listed product has a distinct documented comparison task per category', () => {
  assert.deepEqual(crossListingProblems(categories, rules), [], 'Review product placement or update docs/catalog-cross-listings.json with the distinct selection task.');
});

test('cross-list guard catches missing or stale placements without flagging separate product IDs sharing a repo', () => {
  const repo = 'https://github.com/example/suite';
  const audio = { category_slug:'audio', products:[{id:'studio', github_url:repo}, {id:'editor', github_url:repo}] };
  const video = { id:'video', products:[{id:'studio', github_url:repo}, {id:'player', github_url:repo}] };
  const catalog = [audio, video];
  const accepted = { studio: { audio:'Compare audio capture.', video:'Compare video recording.' } };
  assert.deepEqual(crossListingProblems(catalog, accepted), []);
  assert.deepEqual(crossListingProblems(catalog, {}), ['studio: missing cross-listing rationale for audio, video']);
  assert.deepEqual(crossListingProblems(catalog, {studio:{audio:'Compare audio capture.'}}), ['studio: missing rationale for video']);
  assert.deepEqual(crossListingProblems(catalog, {studio:{audio:'Same task.',video:'Same task.'}}), ['studio: rationale for video repeats another placement']);
  assert.deepEqual(crossListingProblems(catalog, {studio:{...accepted.studio, old:'Former category.'}}), ['studio: stale rationale for old']);
  assert.deepEqual(crossListingProblems([audio], accepted), ['studio: stale cross-listing rationale; product is absent or has one category']);
  assert.deepEqual(crossListingProblems([...catalog,{id:'other',products:[{id:'studio'}]}], accepted), ['studio: missing rationale for other']);
});
