import type { APIRoute } from "astro";
import { siteConfig } from "../config";

export const prerender = true;

export const GET: APIRoute = () => {
  const body = `User-agent: *\nAllow: /\nSitemap: ${siteConfig.siteUrl}/sitemap-index.xml\nSitemap: ${siteConfig.siteUrl}/sitemap-guides.xml\n`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
