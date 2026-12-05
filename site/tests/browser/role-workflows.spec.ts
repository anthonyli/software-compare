import { test, expect } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';

const cases = [
  { slug: 'indie-developer', zh: '独立开发者', en: 'Indie developer', category: 'code-editors', product: 'vscode' },
  { slug: 'content-creator', zh: '内容创作者', en: 'Content creator', category: 'screen-recorders', product: 'obs-studio' },
  { slug: 'visual-designer', zh: '视觉设计师', en: 'Visual designer', category: 'vector-graphics', product: 'inkscape' },
  { slug: 'podcaster', zh: '播客制作人', en: 'Podcast producer', category: 'audio-editors', product: 'ardour' },
  { slug: 'educator', zh: '教师与培训师', en: 'Teacher or trainer', category: 'presentation-tools', product: 'keynote' },
  { slug: 'privacy-first', zh: '重视隐私的效率用户', en: 'Privacy-minded power user', category: 'password-managers', product: 'keepassxc' },
];

test('role discovery links to the existing product catalog in both languages and widths', async ({ page }) => {
  test.setTimeout(90_000);
  const roles = JSON.parse(await readFile(new URL('../../src/lib/role-workflows.json', import.meta.url), 'utf8'));
  const previews = '../docs/design/previews';
  await mkdir(previews, { recursive: true });
  for (const { width, lang } of [{ width: 1280, lang: 'zh-CN' }, { width: 390, lang: 'en' }]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#role-workflows');
    await page.locator(`[data-lang="${lang}"]`).click();
    const brand = await page.locator('.site-header .brand-mark').boundingBox();
    const tools = await page.locator('.header-tools').boundingBox();
    expect(brand!.x + brand!.width).toBeLessThanOrEqual(tools!.x);
    const home = page.locator('#role-workflows');
    await expect(home.getByRole('heading', { level: 2, name: lang === 'en' ? 'Find tools for your workflow' : '按角色找工具' })).toBeVisible();
    const cards = home.locator('[data-role]:visible');
    await expect(cards).toHaveCount(width === 1280 ? 12 : 3);
    for (const image of await cards.locator('.dir-cover img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
    const rows = await cards.evaluateAll(els => new Set(els.map(el => el.getBoundingClientRect().top)).size);
    expect(rows).toBe(3);
    const columns = (selector: string) => page.locator(selector).first().evaluate(el => getComputedStyle(el).gridTemplateColumns);
    expect(await columns('#role-workflows .dir-grid')).toBe(await columns('#categories .dir-grid'));
    const roleCover = await home.locator('.dir-cover').first().boundingBox();
    const categoryCover = await page.locator('#categories .dir-cover').first().boundingBox();
    expect(roleCover!.width).toBeCloseTo(categoryCover!.width, 0);
    expect(roleCover!.height).toBeCloseTo(categoryCover!.height, 0);
    const topNav = page.locator('header nav');
    const categoriesLink = topNav.locator('a[href="/#categories"]');
    const rolesLink = topNav.locator('a[href="/#role-workflows"]');
    await categoriesLink.click();
    await expect(categoriesLink).toHaveAttribute('aria-current', 'location');
    await rolesLink.click();
    await expect(rolesLink).toHaveAttribute('aria-current', 'location');
    await home.screenshot({ path: `${previews}/labs-home-role-cards-${width}-${lang}.png`, animations: 'disabled' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await home.locator('a[href="/workflows/"]').click();
    const directory = page.locator('main');
    await expect(directory.locator('[data-role]')).toHaveCount(roles.length);
    for (const role of roles) {
      await expect(directory.locator(`[data-role="${role.slug}"] img`)).toHaveAttribute('src', `/roles/${role.slug}.svg`);
    }
    for (const item of cases) {
      await directory.locator(`[data-role="${item.slug}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/workflows/${item.slug}/$`));
      const workflow = page.locator(`[data-workflow="${item.slug}"]`);
      await expect(workflow.getByRole('heading', { level: 1, name: lang === 'en' ? item.en : item.zh })).toBeVisible();
      await expect(workflow.locator('.daily-ai li').first()).toBeVisible();
      const steps = workflow.locator('[data-workflow-step]');
      await expect(steps).toHaveCount(3);
      await expect(workflow.locator('.workflow-product-link')).toHaveCount(6);
      if (item.slug === 'content-creator') await workflow.screenshot({ path: `${previews}/labs-home-role-detail-${width}-${lang}.png`, animations: 'disabled' });
      const first = steps.filter({ has: page.locator(`a[href="/p/${item.category}/${item.product}/"]`) });
      await expect(first.locator('a.workflow-category')).toHaveAttribute('href', `/c/${item.category}/`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await first.locator(`a[href="/p/${item.category}/${item.product}/"]`).click();
      await expect(page).toHaveURL(new RegExp(`/p/${item.category}/${item.product}/$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.goto('/workflows/');
    }
  }
});

test('role pages reuse the catalog icons and use the site mark for unverified tools', async ({ page }) => {
  await page.goto('/workflows/data-analyst/');
  const daily = page.locator('.daily-ai');
  for (const id of ['julius', 'trae', 'openrouter']) {
    await expect(daily.locator(`[data-ai-tool="${id}"]`)).toBeVisible();
  }
  await expect(page.locator('.other-free-ai [data-ai-tool="ollama"]')).toBeVisible();
  await expect(daily.locator('[data-ai-tool="julius"] [data-product-logo="placeholder"]')).toBeVisible();
  await expect(daily.locator('[data-ai-tool="julius"] img')).toHaveCount(0);
  await expect(page.locator('.other-free-ai [data-ai-tool="ollama"] [data-product-logo="verified"] img')).toHaveAttribute('src', '/product-logos/ollama.webp');
  const logos = page.locator('[data-workflow] [data-product-logo="verified"] img');
  expect(await logos.count()).toBeGreaterThan(0);
  for (const logo of await logos.all()) {
    await logo.scrollIntoViewIfNeeded();
    await expect.poll(() => logo.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
});
