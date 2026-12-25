import { test, expect } from '@playwright/test';

test('compact email phrases return the same existing search results on desktop and mobile', async ({ page }) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const [compact, spaced, first] of [
      ['Gmail邮件客户端', 'Gmail 邮件客户端', '/p/email-clients/mimestream/'],
      ['苹果邮件客户端', '苹果 邮件客户端', '/p/email-clients/apple-mail/'],
      ['邮件API', '邮件 API', '/p/transactional-email/sendgrid/'],
    ]) {
      const links = page.locator('[data-search-page] a.search-page-hit');
      await page.goto('/search/?q=' + encodeURIComponent(spaced));
      await expect(links.first()).toHaveAttribute('href', first);
      const expected = await links.evaluateAll(els => els.map(el => el.getAttribute('href')));
      await page.goto('/search/?q=' + encodeURIComponent(compact));
      await expect(links.first()).toHaveAttribute('href', first);
      await expect(links).toHaveCount(expected.length);
      expect(await links.evaluateAll(els => els.map(el => el.getAttribute('href')))).toEqual(expected);
    }
  }
});
