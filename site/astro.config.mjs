import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { siteConfig } from "./src/config.ts";
import { guidePairs } from "./src/lib/guide-routes.ts";

const guidePaths = new Set(guidePairs.flatMap(pair => Object.values(pair)));

export default defineConfig({
  site: siteConfig.siteUrl,
  integrations: [sitemap({
    // Report catalog entries separately from categories, workflows and navigation.
    // Bounded files make a failed fetch easy to isolate in Search Console.
    entryLimit: 500,
    chunks: {
      products: item => new URL(item.url).pathname.startsWith("/p/") ? item : undefined,
    },
    customSitemaps: [new URL("/sitemap-guides.xml", siteConfig.siteUrl).href],
    filter(url) {
      const { pathname } = new URL(url);
      return !/^\/(?:search|data-review)\/?$/.test(pathname) && !guidePaths.has(pathname);
    },
  })],
  vite: {
    plugins: [tailwindcss()],
  },
});
