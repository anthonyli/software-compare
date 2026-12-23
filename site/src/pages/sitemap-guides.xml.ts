// SPDX-License-Identifier: Apache-2.0
import type { APIRoute } from "astro";
import { guidePairs } from "../lib/guide-routes";

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const entries = guidePairs.flatMap(pair => {
    const pages = Object.entries(pair).map(([lang, path]) => ({
      lang,
      href: new URL(path, site).href.replaceAll("&", "&amp;"),
    }));
    const alternates = pages.map(({ lang, href }) =>
      `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`
    ).join("");
    return pages.map(({ href }) => `<url><loc>${href}</loc>${alternates}</url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
