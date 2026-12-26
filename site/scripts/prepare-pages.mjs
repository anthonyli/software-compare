import fs from 'node:fs/promises';
import { build } from 'esbuild';
import { adsTxtBody, readAdSenseConfig } from '../src/lib/adsense.mjs';

// Keep existing direct submissions to the old catalog URL working after splitting it.
// Keep the alias out of the index so every child is a flat URL set.
await fs.copyFile('dist/sitemap-index.xml', 'dist/sitemap-0.xml');

// Google can read the index without reporting its children. Advertise the current
// shards directly and expose the non-guide URLs at one stable text sitemap URL.
const locations = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replaceAll('&amp;', '&'));
const shards = locations(await fs.readFile('dist/sitemap-index.xml', 'utf8'));
const origin = new URL(shards[0]).origin;
const catalog = [];
for (const shard of shards) {
  const { pathname } = new URL(shard);
  if (pathname === '/sitemap-guides.xml') continue;
  catalog.push(...locations(await fs.readFile('dist' + pathname, 'utf8')));
}
await fs.writeFile('dist/sitemap-catalog.txt', catalog.sort().join('\n') + '\n');

const robots = await fs.readFile('dist/robots.txt', 'utf8');
const directives = new Set(robots.trimEnd().split(/\r?\n/));
const additions = [...shards, origin + '/sitemap-catalog.txt']
  .map(url => 'Sitemap: ' + url)
  .filter(line => !directives.has(line));
await fs.writeFile('dist/robots.txt', [robots.trimEnd(), ...additions].join('\n') + '\n');

// Pages advanced mode ships one self-contained Worker for the API endpoints.
await build({ entryPoints: ['worker/index.js'], outfile: 'dist/_worker.js',
  bundle: true, format: 'esm', platform: 'browser', conditions: ['workerd'],
  target: 'es2022', minify: true, legalComments: 'inline',
});
await fs.writeFile('dist/_routes.json', JSON.stringify({
  version: 1,
  include: ['/api/*'],
  exclude: [],
}, null, 2) + '\n');

// Astro may prerender ads.txt as a static "Not Found" body when AdSense is off.
// Only ship a real ads.txt when PUBLIC_ADSENSE_CLIENT is configured.
const adsense = readAdSenseConfig(process.env);
const adsTxtPath = 'dist/ads.txt';
if (adsense.publisherId) {
  await fs.writeFile(adsTxtPath, adsTxtBody(adsense.publisherId));
} else {
  await fs.rm(adsTxtPath, { force: true });
}
