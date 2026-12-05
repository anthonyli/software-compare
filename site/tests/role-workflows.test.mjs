import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8'));

test('role workflows define bilingual paths to real catalog comparison and product URLs', () => {
  const roles = read('site/src/lib/role-workflows.json');
  assert.equal(new Set(roles.map((role) => role.slug)).size, roles.length);
  assert.ok(roles.length >= 25);
  const logoSources = read('site/src/lib/product-logo-sources.json');
  const categories = new Map();
  for (const c of [
    ...read('data.json').categories,
    ...readdirSync(new URL('categories/', root)).filter((f) => f.endsWith('.json')).map((f) => read(`categories/${f}`)),
  ]) {
    const slug = c.category_slug || c.id || c.slug;
    if (!categories.has(slug)) categories.set(slug, new Set(c.products.map((p) => p.id)));
  }
  const bilingual = (text) => {
    assert.match(text.zh, /[\u4e00-\u9fff]/);
    assert.match(text.en, /[A-Za-z]/);
    assert.doesNotMatch(text.en, /[\u4e00-\u9fff]/);
  };
  for (const role of roles) {
    assert.ok(readFileSync(new URL(`site/public/roles/${role.slug}.svg`, root)).length);
    bilingual(role.title);
    bilingual(role.description);
    assert.equal(role.steps.length, 3);
    assert.equal(new Set(role.steps.map((s) => s.category)).size, role.steps.length);
    for (const step of role.steps) {
      bilingual(step.title);
      bilingual(step.decision);
      assert.equal(step.products.length, 2);
      assert.equal(new Set(step.products).size, 2);
      for (const id of step.products) {
        assert.ok(Object.hasOwn(logoSources, id), `Missing catalog logo for ${id}`);
        assert.ok(categories.get(step.category)?.has(id), `${role.slug}/${step.category}/${id}`);
      }
    }
  }
});
