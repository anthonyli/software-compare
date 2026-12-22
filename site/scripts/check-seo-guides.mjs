// Run after Astro builds the static pages: node --test scripts/check-seo-guides.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const dist = new URL("../dist/", import.meta.url);
const read = (file) => readFileSync(new URL(file, dist), "utf8");
const html = (path) => read(path.slice(1) + "index.html");
const title = (page) => page.match(/<title>([^<]+)<\/title>/)?.[1].trim() ?? "";
const sitemap = [...read("sitemap-0.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const origin = new URL(sitemap[0]).origin;
const hub = "/free-alternatives/";
const guides = [
  "/guides/mac-free-screen-recorders/",
  "/guides/free-pdf-alternatives/",
  "/guides/video-to-gif-or-mp3/",
];

// Astro emits quoted attributes. Match by name, regardless of their order.
function tags(page, name) {
  return [...page.matchAll(new RegExp("<" + name + "\\b[^>]*>", "gi"))].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/\s([\w-]+)=(["'])(.*?)\2/g)].map(([, key, , value]) => [key, value])),
  );
}

for (const path of [hub, ...guides]) {
  test(path + " has discoverable Chinese and English pages without JavaScript", () => {
    const variants = { "zh-CN": path, en: "/en" + path };
    for (const [lang, route] of Object.entries(variants)) {
      const page = html(route).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
      const links = tags(page, "link");
      const meta = tags(page, "meta");
      const url = origin + route;
      assert.ok(sitemap.includes(url), "Missing sitemap entry for " + route);
      assert.equal(tags(page, "html")[0].lang, lang);
      assert.deepEqual(links.filter((l) => l.rel === "canonical").map((l) => l.href), [url]);
      for (const [locale, target] of Object.entries(variants)) {
        const refs = links.filter((l) => l.rel === "alternate" && l.hreflang === locale);
        assert.deepEqual(refs.map((l) => l.href), [origin + target], route + " → " + locale);
      }
      const descriptions = meta.filter((m) => m.name === "description");
      assert.equal(descriptions.length, 1);
      for (const text of [title(page), descriptions[0].content]) {
        assert.ok(text?.trim(), "Missing title or description for " + route);
        assert.equal(/\p{Script=Han}/u.test(text), lang === "zh-CN", route + " — " + text);
      }
      assert.ok(!meta.some((m) => m.name === "robots" && /noindex/i.test(m.content)));

      const main = page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
      assert.ok(main, "Missing main content for " + route);
      const anchors = tags(main, "a").filter((a) => a.href).map((a) => new URL(a.href, url));
      const internal = new Set(anchors.filter((a) => a.origin === origin).map((a) => a.pathname));
      for (const target of path === hub ? guides : [hub]) {
        const expected = (lang === "en" ? "/en" : "") + target;
        assert.ok(internal.has(expected), "Missing link " + route + " → " + expected);
      }
      for (const target of internal) {
        if (!/^\/(?:en\/)?(?:p|c|guides)\//.test(target)) continue;
        assert.ok(existsSync(new URL(target.slice(1) + "index.html", dist)), "Broken link " + route + " → " + target);
      }
    }
  });
}

test("internal search results are excluded from indexing", () => {
  assert.ok(!sitemap.some((url) => new URL(url).pathname === "/search/"));
  const robots = tags(html("/search/"), "meta").find((m) => m.name === "robots");
  assert.match(robots?.content ?? "", /\bnoindex\b/i);
});

test("OBS Studio titles distinguish recording contexts in both languages", () => {
  const pages = ["audio-recorders", "screen-recorders"].map((category) => html("/p/" + category + "/obs-studio/"));
  for (const readTitle of [title, (page) => tags(page, "html")[0]["data-title-en"]]) {
    const [audio, screen] = pages.map(readTitle);
    assert.match(audio, /OBS Studio/i);
    assert.match(screen, /OBS Studio/i);
    assert.notEqual(audio, screen);
  }
});
