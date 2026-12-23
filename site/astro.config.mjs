import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { siteConfig } from "./src/config.ts";
import { guidePairs } from "./src/lib/guide-routes.ts";

const guidePaths = new Set(guidePairs.flatMap(pair => Object.values(pair)));

export default defineConfig({
  site: siteConfig.siteUrl,
  integrations: [sitemap({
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
