// SPDX-License-Identifier: Apache-2.0
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { prepareSearchIndex } from '../src/lib/search.mjs';
import { isSlicerLanQuery, searchAgentCatalog } from './agent-search.mjs';

const canonical = 'https://compare.sangmu.me';
const hosts = new Set(['compare.sangmu.me', 'localhost', '127.0.0.1', '[::1]']);
const catalogPath = /^\/p\/[a-z0-9-]+\/[a-z0-9-]+\/$/;
let catalog;

async function getIndex(assets, origin) {
  if (catalog?.origin === origin && catalog.expires > Date.now()) return catalog;
  // Fetch the same versioned public artifact that powers the browser search.
  // Do not pass through caller headers or store query strings.
  const result = await assets.fetch(new Request(new URL('/search-index.json', origin)));
  if (!result.ok) throw new Error('Catalog unavailable');
  const { products, workflow_tasks } = await result.json();
  if (!Array.isArray(products)) throw new Error('Invalid catalog');
  const index = prepareSearchIndex(products.filter(p => typeof p?.name === 'string' && catalogPath.test(p.href)));
  catalog = { index, workflowTasks: Array.isArray(workflow_tasks) ? workflow_tasks : [], origin, expires: Date.now() + 60_000 };
  return catalog;
}

const toolInput = z.object({
  query: z.string().min(1).max(120).trim().min(1).describe('Software name, short keywords, or a clear task such as self-hosted web analytics or 3D print slicers with LAN transfer, in Chinese or English'),
  lang: z.enum(['zh', 'en']).optional().describe('Preferred result language; defaults to the query language'),
  limit: z.number().int().min(1).max(8).optional().describe('Maximum results, default 5'),
}).strict();

const output = z.object({
  results: z.array(z.object({
    name: z.string(), category: z.string(), pricing_model: z.string(),
    summary: z.string(), url: z.url(),
  })).max(8),
});

const admissionError = (status, message) => Response.json(
  { jsonrpc: '2.0', id: null, error: { code: -32600, message } }, { status },
);

export async function compareMcp(request, assets, url) {
  const origin = request.headers.get('Origin');
  const host = request.headers.get('Host');
  if (!hosts.has(url.hostname) || (host && host.toLowerCase() !== url.host.toLowerCase()) ||
      (origin !== null && origin !== url.origin)) {
    return admissionError(403, 'Origin or host not allowed');
  }
  const handler = createMcpHandler(() => {
    const server = new McpServer({ name: 'software-compare', version: '1.0.0' });
    server.registerTool('search_software', {
      title: 'Search Compare software',
      description: 'Search the public Compare software catalog by product or task keywords. Returns catalog summaries, pricing models, and Compare links. It does not search the web or verify current prices.',
      inputSchema: toolInput,
      outputSchema: output,
      annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    }, async ({ query, lang, limit = 5 }) => {
      let publicCatalog;
      try {
        publicCatalog = await getIndex(assets, url.origin);
      } catch {
        return { isError: true, content: [{ type: 'text', text: 'Compare catalog is temporarily unavailable.' }] };
      }
      const english = (lang ?? (/\p{Script=Han}/u.test(query) ? 'zh' : 'en')) === 'en';
      const clip = (value, size) => [...String(value || '')].slice(0, size).join('');
      const lanTask = isSlicerLanQuery(query);
      const results = searchAgentCatalog(publicCatalog.index, query, limit, publicCatalog.workflowTasks).map(p => ({
        name: clip(english ? p.name_en || p.name : p.name, 120),
        category: clip(english ? p.category_name_en || p.category_name : p.category_name, 120),
        pricing_model: clip(english ? p.pricing_model_en || p.pricing_model : p.pricing_model, 100),
        summary: clip([
          english ? p.summary_en || p.summary : p.summary,
          lanTask ? (english ? p.slicer_lan_note_en || p.slicer_lan_note : p.slicer_lan_note) : '',
        ].filter(Boolean).join(' '), 300),
        url: canonical + p.href,
      }));
      const result = { results };
      return { structuredContent: result, content: [{ type: 'text', text: JSON.stringify(result) }] };
    });
    return server;
  }, { legacy: 'stateless', maxRequestBodySize: 8192 });
  const response = await handler.fetch(request);
  const headers = new Headers(response.headers);
  headers.set('Cache-Control', 'no-store');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(response.body, { status: response.status, headers });
}
