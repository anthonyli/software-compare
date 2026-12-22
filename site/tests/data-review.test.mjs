// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogReviewDay, pricingReview, pricingReviewDate, pricingReviewQueue } from '../src/lib/data-review.mjs';

test('review dates must be real date-only values; collection dates are not a fallback', () => {
  for (const invalid of ['2026-02-29', '2026-04-31', '2026-1-01', '2026-10-01T00:00:00Z', null, 20261222]) {
    assert.equal(pricingReviewDate(invalid), null);
    assert.equal(pricingReview(invalid, '2027-01-01').state, 'undated');
  }
  assert.equal(pricingReviewDate('2024-02-29'), '2024-02-29');
  assert.equal(pricingReview('2027-01-02', '2027-01-01').state, 'undated');
  assert.equal(pricingReview('2027-01-01', '2027-01-01').age, 0);
  assert.throws(() => pricingReview('2026-10-03', 'bad'), RangeError);
});

test('pricing review is due after 90 China calendar days', () => {
  assert.equal(catalogReviewDay(new Date('2026-12-31T15:59:59Z')), '2026-12-31');
  assert.equal(catalogReviewDay(new Date('2026-12-31T16:00:00Z')), '2027-01-01');
  assert.deepEqual(pricingReview('2026-10-03', '2027-01-01'), { state: 'current', date: '2026-10-03', age: 90 });
  assert.deepEqual(pricingReview('2026-10-02', '2027-01-01'), { state: 'overdue', date: '2026-10-02', age: 91 });
});

test('review queue separates missing dates, orders oldest first and retains category-specific entries', () => {
  const product = (href, verified_at) => ({ href, verified_at, collected_at: '2026-12-30' });
  const queue = pricingReviewQueue([
    product('/p/d/shared/', '2026-10-02'),
    product('/p/a/fresh/', '2026-10-03'),
    product('/p/b/shared/', '2026-10-02'),
    product('/p/a/first/', '2026-01-01'),
    product('/p/c/unknown/', null),
    product('/p/a/future/', '2027-01-03'),
  ], '2027-01-01');
  assert.deepEqual(queue.overdue.map(row => row.product.href), ['/p/a/first/', '/p/b/shared/', '/p/d/shared/']);
  assert.deepEqual(queue.undated.map(row => row.product.href), ['/p/a/future/', '/p/c/unknown/']);
  assert.ok(queue.undated.every(row => row.date === null && row.age === null));
});
