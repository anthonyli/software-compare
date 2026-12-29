import { test, expect } from '@playwright/test';

test('homepage prioritizes media while retaining all other groups and media cards', async ({ page }) => {
  await page.goto('/');
  const groups = page.locator('#categories > [id^="group-"]');
  expect(await groups.evaluateAll(nodes => nodes.map(node => node.id))).toEqual([
    'group-media', 'group-cloud', 'group-network', 'group-lifestyle', 'group-ai', 'group-creative', 'group-office',
    'group-files', 'group-system', 'group-security', 'group-dev',
  ]);
  await expect(page.locator('#categories .group-jump a').first()).toHaveAttribute('href', '#group-media');
  const links = page.locator('#group-media .dir-grid a.dir-card');
  expect(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual([
    '/c/screen-recorders/', '/c/video-editors/', '/c/audio-editors/',
    '/c/audio-recorders/', '/c/system-audio-routing/', '/c/transcription-tools/', '/c/local-tts-engines/', '/c/converters/', '/c/self-hosted-media-servers/', '/c/local-video-players/',
    '/c/local-music-players/', '/c/music-streaming/', '/c/podcast-clients/',
  ]);
});
