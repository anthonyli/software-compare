import fs from 'node:fs/promises';
import { build } from 'esbuild';
import { adsTxtBody, readAdSenseConfig } from '../src/lib/adsense.mjs';

// Keep existing direct submissions to the old catalog URL working after splitting it.
// Keep the alias out of the index so every child is a flat URL set.
await fs.copyFile('dist/sitemap-index.xml', 'dist/sitemap-0.xml');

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
