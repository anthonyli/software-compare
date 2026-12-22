// SPDX-License-Identifier: Apache-2.0
export const REVIEW_AFTER_DAYS = 90;
const DAY = 86_400_000;
const CHINA_OFFSET_MS = 8 * 3_600_000;

function dateMillis(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const ms = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === value ? ms : null;
}

export function catalogReviewDay(now = new Date()) {
  return new Date(now.getTime() + CHINA_OFFSET_MS).toISOString().slice(0, 10);
}

export function pricingReviewDate(value) {
  return dateMillis(value) === null ? null : value;
}

export function pricingReview(value, asOf = catalogReviewDay()) {
  const today = dateMillis(asOf);
  if (today === null) throw new RangeError('Expected a valid YYYY-MM-DD review day');
  const verified = dateMillis(value);
  if (verified === null || verified > today) return { state: 'undated', date: null, age: null };
  const age = (today - verified) / DAY;
  return { state: age > REVIEW_AFTER_DAYS ? 'overdue' : 'current', date: value, age };
}

export function pricingReviewQueue(products, asOf = catalogReviewDay()) {
  const rows = products.map(product => ({ product, ...pricingReview(product.verified_at, asOf) }));
  const byPath = (a, b) => a.product.href.localeCompare(b.product.href, 'en');
  return {
    overdue: rows.filter(row => row.state === 'overdue').sort((a, b) => b.age - a.age || byPath(a, b)),
    undated: rows.filter(row => row.state === 'undated').sort(byPath),
  };
}
