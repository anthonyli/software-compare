// Run after Astro builds the static pages: node --test scripts/check-seo-guides.mjs
import assert from "node:assert/strict";
import { sep } from "node:path";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const dist = new URL("../dist/", import.meta.url);
const read = (file) => readFileSync(new URL(file, dist), "utf8");
const html = (path) => read(path.slice(1) + "index.html");
const title = (page) => page.match(/<title>([^<]+)<\/title>/)?.[1].trim() ?? "";
const locations = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const origin = new URL(process.env.PUBLIC_SITE_URL || "http://localhost:4321").origin;
const maps = locations(read("sitemap-index.xml"));
const sitemap = maps.flatMap(url => {
  assert.equal(new URL(url).origin, origin);
  return locations(read(new URL(url).pathname.slice(1)));
});
const guideMap = read("sitemap-guides.xml");
const hub = "/free-alternatives/";
const guides = [
  "/guides/mac-free-screen-recorders/",
  "/guides/free-pdf-alternatives/",
  "/guides/video-to-gif-or-mp3/",
];
const adobeGuide = "/guides/adobe-workflow-alternatives/";
const allGuides = [...guides, adobeGuide];

// Astro emits quoted attributes. Match by name, regardless of their order.
function tags(page, name) {
  return [...page.matchAll(new RegExp("<" + name + "\\b[^>]*>", "gi"))].map(([tag]) =>
    Object.fromEntries([...tag.matchAll(/\s([\w-]+)=(["'])(.*?)\2/g)].map(([, key, , value]) => [key, value])),
  );
}

test("author contact uses the site's header and footer with a mail fallback in both languages", () => {
  const local = "http://127.0.0.1:8792/chat.js";
  const chat = origin === "http://127.0.0.1:4494" && process.env.PUBLIC_FANS_CHAT_URL === local
    ? local : "https://fans.sangmu.me/chat.js";
  for (const path of ["/", "/c/browsers/", "/p/screen-recorders/obs-studio/", "/privacy/", "/en" + guides[0]]) {
    const page = html(path);
    const scripts = tags(page, "script").filter(s => s["data-site"] === "compare");
    assert.equal(scripts.length, 1, path);
    assert.equal(scripts[0].src, chat, path);
    assert.equal(scripts[0].referrerpolicy, "no-referrer", path);
    const entries = tags(page, "a").filter(link => link["data-sangmu-open"] === "compare");
    assert.equal(entries.length, 2, path);
    for (const link of entries) {
      assert.equal(link["aria-haspopup"], "dialog", path);
      assert.equal(link.href, "mailto:anthonyli1021@gmail.com", path);
    }
    assert.doesNotMatch(page, /data-feedback-float/);
    assert.match(page, /https:\/\/github\.com\/anthonyli\/software-compare\/issues/);
  }
});

test("sitemap index covers every indexable page exactly once at its canonical address", () => {
  assert.ok(!maps.includes(origin + "/sitemap-0.xml"));
  assert.equal(read("sitemap-0.xml"), read("sitemap-index.xml"));
  assert.ok(maps.includes(origin + "/sitemap-pages-0.xml"));
  assert.ok(maps.includes(origin + "/sitemap-products-0.xml"));
  assert.ok(maps.includes(origin + "/sitemap-guides.xml"));
  for (const map of maps) {
    const file = new URL(map).pathname.slice(1);
    const xml = read(file);
    assert.match(xml, /<urlset\s/, file);
    const entries = locations(xml);
    assert.ok(entries.length > 0 && entries.length <= 500, file);
    for (const url of entries) {
      assert.equal(new URL(url).pathname.startsWith("/p/"), file.startsWith("sitemap-products-"), url);
    }
  }
  const expected = [];
  for (const name of readdirSync(dist, { recursive: true })) {
    const file = name.split(sep).join("/");
    if (!/(^|\/)index\.html$/.test(file)) continue;
    const head = read(file).split("</head>")[0];
    if (tags(head, "meta").some(m => m.name === "robots" && /\bnoindex\b/i.test(m.content))) continue;
    const url = origin + "/" + file.slice(0, -"index.html".length);
    assert.deepEqual(tags(head, "link").filter(l => l.rel === "canonical").map(l => l.href), [url], file);
    expected.push(url);
  }
  assert.deepEqual([...sitemap].sort(), expected.sort());
});

test("robots advertises every current shard and a single complete text catalog", () => {
  const robots = read("robots.txt").split(/\r?\n/);
  assert.ok(robots.includes("User-agent: *") && robots.includes("Allow: /"));
  const advertised = robots.filter(line => /^sitemap:/i.test(line));
  const expected = [origin + "/sitemap-index.xml", ...maps, origin + "/sitemap-catalog.txt"];
  assert.deepEqual(advertised.sort(), expected.map(url => "Sitemap: " + url).sort());

  const guides = new Set(locations(guideMap));
  const text = read("sitemap-catalog.txt");
  const entries = text.trimEnd().split("\n");
  assert.ok(entries.length <= 50000 && Buffer.byteLength(text) <= 50 * 1024 * 1024);
  assert.deepEqual(entries, sitemap.filter(url => !guides.has(url)).sort());
});

test("catalog footers link directly to both guide hubs without scripts", () => {
  for (const url of sitemap) {
    const { pathname } = new URL(url);
    if (!/^\/(?:p|c|workflows)\//.test(pathname)) continue;
    const footer = html(pathname).match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer, pathname);
    const anchors = tags(footer, "a");
    for (const [lang, href] of [["zh-CN", hub], ["en", "/en" + hub]]) {
      assert.ok(anchors.some(a => a.href === href && a.hreflang === lang && a.lang === lang), pathname + " → " + href);
    }
  }
});

test("the homepage, categories and matching products link to both language URLs without scripts", () => {
  const entryPoints = [
    ["/", [hub, ...guides]],
    ["/c/screen-recorders/", [guides[0]]],
    ["/c/pdf-tools/", [guides[1]]],
    ["/c/converters/", [guides[2]]],
    ["/p/screen-recorders/obs-studio/", [guides[0]]],
    ["/p/pdf-tools/libreoffice/", [guides[1]]],
    ["/p/converters/ffmpeg/", [guides[2]]],
    ["/p/converters/cloudconvert/", [guides[2]]],
  ];
  for (const [from, routes] of entryPoints) {
    const links = tags(html(from).split("<main")[1].split("</main>")[0], "a");
    for (const route of routes) {
      for (const [lang, path] of [["zh-CN", route], ["en", "/en" + route]]) {
        assert.ok(links.some(l => l.href === path && l.hreflang === lang), from + " → " + path);
      }
    }
  }
  const expected = [hub, ...allGuides].flatMap(path => [origin + path, origin + "/en" + path]);
  assert.deepEqual(locations(guideMap).sort(), expected.sort());
});

for (const path of [hub, ...allGuides]) {
  test(path + " has discoverable Chinese and English pages without JavaScript", () => {
    const variants = { "zh-CN": path, en: "/en" + path };
    for (const [lang, route] of Object.entries(variants)) {
      const page = html(route).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
      const links = tags(page, "link");
      const meta = tags(page, "meta");
      const url = origin + route;
      assert.ok(sitemap.includes(url), "Missing sitemap entry for " + route);
      assert.equal(tags(page, "html")[0].lang, lang);
      const entry = guideMap.split("<url>").find(xml => xml.startsWith(`<loc>${url}</loc>`));
      assert.ok(entry, "Missing guide sitemap entry for " + route);
      const alternates = tags(entry.split("</url>")[0], "xhtml:link");
      assert.equal(alternates.length, 2);
      assert.deepEqual(links.filter((l) => l.rel === "canonical").map((l) => l.href), [url]);
      for (const [locale, target] of Object.entries(variants)) {
        const refs = links.filter((l) => l.rel === "alternate" && l.hreflang === locale);
        assert.ok(alternates.some(l => l.rel === "alternate" && l.hreflang === locale && l.href === origin + target));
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
      assert.match(main, /schema\.org\/BreadcrumbList/);
      const headings = [...main.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)];
      assert.equal(headings.length, 1);
      assert.equal(/\p{Script=Han}/u.test(headings[0][1]), lang === "zh-CN");
      const anchors = tags(main, "a").filter((a) => a.href).map((a) => new URL(a.href, url));
      const internal = new Set(anchors.filter((a) => a.origin === origin).map((a) => a.pathname));
      for (const target of path === hub ? allGuides : [hub]) {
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

test("product pages link to other uses of the same software with distinct bilingual descriptions", () => {
  const pairs = [
    ["sumatra-pdf", "pdf-tools", "ebook-readers"],
  ];
  for (const [id, left, right] of pairs) {
    const descriptions = [left, right].map((category, index) => {
      const path = `/p/${category}/${id}/`;
      const target = `/p/${index ? left : right}/${id}/`;
      const page = html(path);
      const related = page.match(/<p\b[^>]*data-other-uses[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? "";
      assert.ok(tags(related, "a").some(a => a.href === target), path + " → " + target);
      const zh = tags(page, "meta").find(m => m.name === "description")?.content ?? "";
      const en = tags(page, "html")[0]["data-desc-en"] ?? "";
      assert.match(zh, /\p{Script=Han}/u, path);
      assert.match(en, /[A-Za-z]/, path);
      assert.doesNotMatch(en, /\p{Script=Han}/u, path);
      const hero = page.match(/<header class="detail-hero[^>]*>([\s\S]*?)<\/header>/)?.[1] ?? "";
      assert.ok(hero.includes(zh) && hero.includes(en), "Descriptions must match the visible summary on " + path);
      return { zh, en };
    });
    for (const lang of ["zh", "en"]) {
      assert.notEqual(descriptions[0][lang], descriptions[1][lang], id + " " + lang);
    }
  }
  for (const slug of ["ai-coding/goose", "database-migrations/goose-db-migrations"]) {
    assert.ok(!html(`/p/${slug}/`).includes("data-other-uses"), slug);
  }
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


test("Adobe workflow guide renders eight real anchored sections with bilingual hub entry and actual catalog links before scripts", () => {
  const guide = adobeGuide;
  const keys = ["photoshop", "illustrator", "lightroom", "premiere", "after-effects", "indesign", "acrobat", "audition"];
  for (const locale of ["", "/en"]) {
    const route = locale + guide;
    const pageMain = html(route).split("<main")[1].split("</main>")[0];
    const hubMain = html(locale + hub).split("<main")[1].split("</main>")[0];
    for (const key of keys) {
      assert.ok(tags(pageMain, "section").some(x => x.id === key && x["data-adobe-workflow"] === key));
      assert.ok(tags(pageMain, "a").some(x => x.href === "#" + key));
      assert.ok(tags(hubMain, "a").some(x => x.href === route + "#" + key));
    }
    assert.equal(tags(pageMain, "section").filter(x => x["data-adobe-workflow"]).length, 8);
    const links = tags(pageMain, "a");
    // Astro may emit boolean data attributes as bare names or empty strings.
    for (const marker of ["product", "category"]) {
      const pattern = new RegExp("<a\\b[^>]*data-adobe-" + marker + "[^>]*>", "g");
      const hrefs = [...pageMain.matchAll(pattern)].map(match => tags(match[0], "a")[0].href);
      assert.equal(hrefs.length, 16, marker);
      for (const href of hrefs) assert.ok(existsSync(new URL(href.slice(1) + "index.html", dist)), href);
    }
    assert.ok(links.some(x => x.href === "https://docs.gimp.org/3.2/en/file-psd-export.html"));
    assert.match(pageMain, locale ? /PSD copy/ : /PSD 副本/);
    assert.match(pageMain, locale ? /SESX and plug-in transfer are not guaranteed/ : /不能保证 SESX 和插件迁移/);
    assert.match(pageMain, locale ? /full ready-to-run vendor download is paid/ : /完整预编译版需要付费获取/);
  }
  assert.ok(!tags(html("/").split("<main")[1].split("</main>")[0], "a").some(x => x.href === guide || x.href === "/en" + guide));
});

test("Photoshop task links target a unique bilingual section in initial HTML, without widening other navigation", () => {
  const targets = [
    ["zh-CN", adobeGuide + "#photoshop", "换掉 Photoshop 前，先用 PSD 副本验证迁移"],
    ["en", "/en" + adobeGuide + "#photoshop", "Before switching from Photoshop: test a PSD copy"],
  ];
  for (const from of ["/c/image-editors/", "/p/image-editors/adobe-photoshop/"]) {
    const main = html(from).split("<main")[1].split("</main>")[0];
    const links = tags(main, "a");
    assert.equal(tags(main, "p").filter(p => p["data-contextual-guide"] === "adobe-photoshop").length, 1, from);
    for (const [lang, href, label] of targets) {
      const match = links.filter(l => l.href === href && l.hreflang === lang && l.lang === lang);
      assert.equal(match.length, 1, from + " → " + href);
      assert.equal(match[0]["aria-label"], label);
      const target = new URL(href, origin);
      assert.equal(target.origin, origin);
      assert.ok(existsSync(new URL(target.pathname.slice(1) + "index.html", dist)), href);
      const section = tags(html(target.pathname), "section").filter(s => "#" + s.id === target.hash);
      assert.equal(section.length, 1, href);
      assert.equal(section[0]["data-adobe-workflow"], "photoshop");
    }
  }
  for (const unrelated of ["/", "/c/pdf-tools/", "/p/image-editors/gimp/", "/p/image-editors/krita/", "/p/pdf-tools/libreoffice/"]) {
    const main = html(unrelated).split("<main")[1].split("</main>")[0];
    assert.ok(!tags(main, "a").some(l => targets.some(([, href]) => l.href === href)), unrelated);
  }
  assert.ok(sitemap.every(url => new URL(url).hash === ""), "fragments are not sitemap URLs");
});


test("merged comparison routes preserve old bookmarks and product identities", () => {
  const redirects = read("_redirects").split(/\r?\n/);
  const search = JSON.parse(read("search-index.json")).products;
  const votes = new Set(JSON.parse(read("vote-catalog.json")).ids);
  const migrations = [
    ["self-hosted-project-management", "team-project-management", ["openproject","plane","taiga","redmine","leantime","kanboard"]],
    ["cloud-team-project-management", "team-project-management", ["jira-cloud","linear","trello","asana-work-management","clickup","monday-work-management"]],
    ["website-cms", "content-management-systems", ["wordpress","drupal","joomla","ghost","typo3","grav"]],
    ["headless-cms", "content-management-systems", ["strapi","directus","payload","sanity","contentful","storyblok"]],
    ["oci-container-registries", "artifact-registries", ["harbor","zot-registry","distribution-registry","project-quay"]],
    ["package-artifact-repositories", "artifact-registries", ["nexus-repository","jfrog-artifactory","verdaccio","proget","pulp"]],
  ];
  for (const [oldSlug,newSlug,ids] of migrations) {
    assert.ok(!sitemap.includes(origin + "/c/" + oldSlug + "/"));
    assert.ok(sitemap.includes(origin + "/c/" + newSlug + "/"));
    for (const suffix of ["","/"]) {
      assert.ok(redirects.includes("/c/"+oldSlug+suffix+" /c/"+newSlug+"/ 301"));
      for (const id of ids) {
        const from="/p/"+oldSlug+"/"+id;
        const to="/p/"+newSlug+"/"+id+"/";
        assert.ok(redirects.includes(from+suffix+" "+to+" 301"));
        assert.ok(!sitemap.includes(origin+from+"/"));
        assert.ok(sitemap.includes(origin+to));
        assert.equal(search.filter(p=>p.id===id && p.href===to).length,1);
        assert.ok(votes.has(id));
        assert.deepEqual(tags(html(to).split("</head>")[0],"link").filter(l=>l.rel==="canonical").map(l=>l.href),[origin+to]);
      }
    }
  }
});


test("topic navigation keeps every comparison card and direct topic hash in initial HTML", () => {
  const nav = JSON.parse(readFileSync(new URL("../src/category-navigation.json",import.meta.url),"utf8"));
  const home = html("/");
  const links=tags(home,"a");
  const cards=links.filter(x=>x.class?.split(" ").includes("dir-card") && x["data-topic"]);
  const expected=nav.flatMap(g=>g.sections.flatMap(s=>s.slugs.map(slug=>"/c/"+slug+"/")));
  assert.deepEqual(cards.map(c=>c.href).sort(),expected.sort());
  assert.equal(new Set(expected).size,expected.length);
  assert.ok(cards.every(c=>c.hidden===undefined));
  const menu=links.filter(x=>x.class?.split(" ").includes("cat-menu-link"));
  assert.equal(menu.length,nav.flatMap(g=>g.sections).length);
  for(const g of nav)for(const section of g.sections){
    const id="topic-"+g.id+"-"+section.id;
    assert.equal(links.filter(x=>x.id===id && x.href==="#"+id).length,1);
    assert.equal(menu.filter(x=>x.href==="/#"+id).length,1);
    for(const slug of section.slugs)assert.ok(cards.some(x=>x.href==="/c/"+slug+"/" && x["data-topic"]===section.id));
  }
  assert.match(home,/id="group-files"/);assert.match(home,/id="group-security"/);
});

test("specialist category consolidation keeps only canonical product URLs, votes and discovery", () => {
  const redirects=readFileSync(new URL("_redirects",dist),"utf8");
  const search=JSON.parse(read("search-index.json")).products;
  const votes=new Set(JSON.parse(readFileSync(new URL("vote-catalog.json",dist),"utf8")).ids);
  const moves=[["antivirus-security","application-firewalls",["lulu","opensnitch","portmaster"]],["remote-desktop","mobile-screen-mirroring",["scrcpy"]],["cleaners","disk-space-analyzers",["dua-cli","windirstat","ncdu","gdu"]],["cleaners","duplicate-file-finders",["czkawka","dupeguru","fclones"]]];
  for(const [oldSlug,newSlug,ids] of moves){
    const oldCategory=html("/c/"+oldSlug+"/");
    assert.ok(tags(oldCategory,"a").some(a=>a.href==="/c/"+newSlug+"/"));
    assert.ok(sitemap.includes(origin+"/c/"+oldSlug+"/"));
    for(const id of ids){
      const from="/p/"+oldSlug+"/"+id,to="/p/"+newSlug+"/"+id+"/";
      for(const suffix of ["","/"])assert.ok(redirects.includes(from+suffix+" "+to+" 301"));
      assert.ok(!sitemap.includes(origin+from+"/"));
      assert.ok(sitemap.includes(origin+to));
      assert.equal(search.filter(p=>p.id===id).length,1);
      assert.equal(search.find(p=>p.id===id).href,to);
      assert.ok(votes.has(id));
      assert.deepEqual(tags(html(to).split("</head>")[0],"link").filter(l=>l.rel==="canonical").map(l=>l.href),[origin+to]);
    }
  }
});
