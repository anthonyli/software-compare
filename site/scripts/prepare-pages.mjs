import fs from 'node:fs/promises';
import { build } from 'esbuild';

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
