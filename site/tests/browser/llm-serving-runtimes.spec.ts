import { test, expect, type Page } from '@playwright/test';

const rows = [
  ['llama-cpp', 'Unix service.sock', 'Unix service.sock'],
  ['vllm', 'macOS 15+', 'macOS 15+'],
  ['sglang', 'macOS 14+', 'macOS 14+'],
  ['mlx-lm', '不是已发布能力', 'not released functionality'],
  ['localai', '管理员权限', 'admin privilege'],
  ['tensorrt-llm', '七个内核目录', 'seven kernel directories'],
] as const;

async function expectNoPageOverflow(page: Page, context: string) {
  const geometry = await page.evaluate(() => {
    const viewport = innerWidth;
    const scroll = document.documentElement.scrollWidth;
    return { viewport, scroll, offenders: scroll > viewport ? [...document.querySelectorAll('main *')]
      .filter(e => { const rect = e.getBoundingClientRect(); return rect.right > viewport + 1 && rect.left >= 0 && !e.closest('.overflow-x-auto, #matrix'); })
      .slice(0, 8).map(e => ({ tag: e.tagName, className: e.getAttribute('class'), text: e.textContent?.slice(0, 90) })) : [] };
  });
  expect(geometry.scroll, `${context}: ${JSON.stringify(geometry)}`).toBeLessThanOrEqual(geometry.viewport);
}

for (const [width, scope] of [[1280, '#matrix'], [390, '#card-list']] as const) {
  for (const lang of ['zh-CN', 'en']) {
    test(`LLM runtimes ${width} ${lang}: licensing, hardware and readable pages`, async ({ page }) => {
      await page.route('**/api/votes?*', route => route.fulfill({ json: { votes: [] } }));
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/c/llm-serving-runtimes/');
      await page.locator(`[data-lang="${lang}"]`).click();
      await expect(page.locator('[data-llm-serving-notes] a[href="https://github.com/huggingface/text-generation-inference"]')).toBeVisible();
      for (const [id] of rows) await expect(page.locator(`${scope} [data-product-id="${id}"]`)).toBeVisible();
      for (const id of ['llama-cpp', 'vllm']) {
        const img = page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"] img`);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toHaveAttribute('src', `/product-logos/${id}.webp`);
        await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBe(96);
      }
      await expectNoPageOverflow(page, `category ${width} ${lang}`);
      for (const [id, zh, en] of rows) {
        await page.goto(`/p/llm-serving-runtimes/${id}/`);
        await page.locator(`[data-lang="${lang}"]`).click();
        await expect(page.locator(`main .t-${lang === 'en' ? 'en' : 'zh'}`).filter({ hasText: lang === 'en' ? en : zh }).first()).toBeVisible();
        await expectNoPageOverflow(page, `${id} ${width} ${lang}`);
      }
    });
  }
}
