// SPDX-License-Identifier: Apache-2.0
import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/votes?*', route => route.fulfill({ json: { votes: [] } }));
});
for (const [category, id, logoWidth, logoHeight] of [
  [
    "appointment-scheduling-tools",
    "cal-com",
    96,
    96
  ],
  [
    "api-mocking-tools",
    "mockoon",
    96,
    46
  ],
  [
    "ai-agent-observability",
    "langfuse",
    96,
    96
  ],
  [
    "error-tracking",
    "sentry",
    96,
    88
  ],
  [
    "task-management-tools",
    "things-3",
    96,
    96
  ],
  [
    "managed-code-sandboxes",
    "e2b",
    64,
    60
  ],
  [
    "managed-code-sandboxes",
    "daytona",
    96,
    96
  ],
  [
    "mind-mapping-tools",
    "mindnode",
    96,
    96
  ],
  [
    "habit-tracking-tools",
    "streaks",
    96,
    96
  ],
  [
    "email-clients",
    "spark-mail",
    96,
    96
  ],
  [
    "mac-keep-awake",
    "lungo",
    96,
    96
  ],
  [
    "feature-flag-platforms",
    "launchdarkly",
    96,
    96
  ]
] as const) {
  test(`official ${id} logo loads on desktop, mobile and details`, async ({ page }) => {
    const path = `/product-logos/${id}.webp`;
    for (const [width, scope] of [[1280, '#matrix'], [390, '#card-list']] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/c/${category}/`);
      const image = page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"] img`);
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveAttribute('src', path);
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([logoWidth, logoHeight]);
    }
    await page.goto(`/p/${category}/${id}/`);
    const image = page.locator('.detail-hero [data-product-logo="verified"] img');
    await expect(image).toHaveAttribute('src', path);
    await expect(image).toHaveAttribute('alt', '');
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => [el.naturalWidth, el.naturalHeight])).toEqual([logoWidth, logoHeight]);
  });
}
