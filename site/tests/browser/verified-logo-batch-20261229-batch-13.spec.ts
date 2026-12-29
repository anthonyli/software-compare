import { test, expect } from '@playwright/test';

// One check per category, sharing the listing navigations for related products.
const categories = [
  ['system-voice-dictation', [['wispr-flow', 'png', 400, 400]]],
  ['font-management-tools', [['typeface-font-manager', 'png', 128, 128], ['font-manager-gtk', 'webp', 96, 96]]],
  ['newsletter-platforms', [['buttondown', 'png', 128, 128]]],
  ['private-overlay-networks', [['zerotier', 'png', 360, 352]]],
  ['podcast-clients', [['pocket-casts', 'png', 108, 108]]],
  ['desktop-image-viewers', [['nomacs', 'webp', 96, 96], ['qview', 'webp', 96, 96]]],
  ['file-backup', [['kup', 'webp', 96, 96]]],
  ['habit-tracking-tools', [['habitica', 'png', 175, 175]]],
  ['http-web-servers', [['lighttpd', 'png', 150, 150]]],
  ['system-audio-routing', [['pipewire', 'png', 180, 180]]],
  ['shell-interpreters', [['elvish', 'png', 180, 180]]],
] as const;
for (const [category, entries] of categories) test(`verified product icon renders in ${category}`, async ({page}) => {
  await page.route('**/api/votes?*', r => r.fulfill({json:{votes:[]}}));
  for (const [width, scope] of [[1280, '#matrix'], [390, '#card-list']] as const) {
    await page.setViewportSize({width, height:900});
    await page.goto(`/c/${category}/`);
    for (const [id, extension, naturalWidth, naturalHeight] of entries) {
      const badge=page.locator(`${scope} [data-product-id="${id}"] [data-product-logo="verified"]`).first();
      await badge.scrollIntoViewIfNeeded(); await expect(badge).toBeVisible();
      const img=badge.locator('img'); await expect(img).toHaveAttribute('src',`/product-logos/${id}.${extension}`);
      await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([naturalWidth,naturalHeight]);
      await expect(badge).toHaveAttribute('aria-hidden','true');
      if(id==='pocket-casts') await expect.poll(()=>img.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(22);
    }
  }
  for (const [id, extension, naturalWidth, naturalHeight] of entries) {
    await page.goto(`/p/${category}/${id}/`);
    const badge=page.locator('.detail-hero [data-product-logo="verified"]').first();
    const img=badge.locator('img'); await expect(img).toBeVisible();
    await expect(img).toHaveAttribute('src',`/product-logos/${id}.${extension}`);
    await expect.poll(()=>img.evaluate((el:HTMLImageElement)=>[el.naturalWidth,el.naturalHeight])).toEqual([naturalWidth,naturalHeight]);
    if(id==='pocket-casts') await expect.poll(()=>img.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(22);
  }
});
