// SPDX-License-Identifier: Apache-2.0
import { test, expect } from "@playwright/test";

test("home shortcuts follow the reader's language and GIF settings update the example", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const nav = page.locator("[data-guide-nav]");
  await expect(nav.getByRole("link", { name: "视频转 GIF 或 MP3" })).toHaveAttribute("href", "/guides/video-to-gif-or-mp3/");
  await page.locator('[data-lang="en"]').click();
  await nav.getByRole("link", { name: "Video to GIF or MP3" }).click();
  await expect(page).toHaveURL(/\/en\/guides\/video-to-gif-or-mp3\/$/);
  const gif = page.locator("[data-command]").first();
  const start = gif.locator('input[name="start"]');
  await start.fill("-1");
  await expect(gif.locator("[data-copy]")).toBeDisabled();
  await expect(gif.locator("code")).toBeEmpty();
  await start.fill("3");
  await gif.locator('select[name="duration"]').selectOption({ label: "2" });
  await gif.locator('select[name="width"]').selectOption({ label: "720" });
  await expect(gif.locator("[data-copy]")).toBeEnabled();
  await expect(gif.locator("code")).toHaveText(/ffmpeg -n -ss 3 -t 2 .*scale=720:.*demo.gif$/);
  await expect(page.locator("[data-command]").last().locator("code")).toContainText("-map 0:a:0");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the examples and language switch work before JavaScript loads", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/guides/video-to-gif-or-mp3/");
    await page.locator('a[data-lang="en"]').click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("[data-command] code")).toHaveCount(2);
    await expect(page.locator("[data-gif-settings]")).toBeHidden();
    await expect(page.locator("[data-copy]:visible")).toHaveCount(0);
  } finally {
    await context.close();
  }
});
