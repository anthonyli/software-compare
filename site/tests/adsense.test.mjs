import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  adsTxtBody,
  adsensePublisherId,
  normalizeAdSenseClient,
  normalizeAdSenseSlot,
  readAdSenseConfig,
} from "../src/lib/adsense.mjs";

const file = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("AdSense client and slot validation", () => {
  assert.equal(normalizeAdSenseClient("ca-pub-1234567890123456"), "ca-pub-1234567890123456");
  assert.equal(normalizeAdSenseClient(" ca-pub-1234567890123456 "), "ca-pub-1234567890123456");
  assert.equal(normalizeAdSenseClient("pub-1234567890123456"), null);
  assert.equal(normalizeAdSenseClient(""), null);
  assert.equal(normalizeAdSenseClient(undefined), null);
  assert.equal(normalizeAdSenseSlot("1234567890"), "1234567890");
  assert.equal(normalizeAdSenseSlot("abc"), null);
  assert.equal(adsensePublisherId("ca-pub-1234567890123456"), "pub-1234567890123456");
  assert.equal(
    adsTxtBody("pub-1234567890123456"),
    "google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n",
  );
});

test("readAdSenseConfig stays off without a valid client", () => {
  assert.deepEqual(readAdSenseConfig({}), {
    enabled: false,
    client: null,
    publisherId: null,
    slotInline: null,
  });
  assert.deepEqual(
    readAdSenseConfig({
      PUBLIC_ADSENSE_CLIENT: "ca-pub-1234567890123456",
      PUBLIC_ADSENSE_SLOT_INLINE: "9988776655",
    }),
    {
      enabled: true,
      client: "ca-pub-1234567890123456",
      publisherId: "pub-1234567890123456",
      slotInline: "9988776655",
    },
  );
});

test("AdSense components gate on config and label ads", () => {
  const loader = file("../src/components/AdSenseLoader.astro");
  const slot = file("../src/components/AdSlot.astro");
  const layout = file("../src/layouts/Layout.astro");
  const adsTxt = file("../src/pages/ads.txt.ts");
  const category = file("../src/pages/c/[slug].astro");
  const product = file("../src/pages/p/[category]/[id].astro");
  const privacy = file("../src/pages/privacy.astro");
  const terms = file("../src/pages/terms.astro");
  const ui = file("../src/i18n/ui.ts");

  assert.match(loader, /pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/);
  assert.match(loader, /data-adsense-loader/);
  assert.match(slot, /data-adsense-slot/);
  assert.match(slot, /adsbygoogle/);
  assert.match(layout, /AdSenseLoader/);
  assert.match(layout, /ads\?: boolean/);
  assert.match(adsTxt, /adsTxtBody/);
  assert.match(category, /<AdSlot/);
  assert.match(product, /<AdSlot/);
  for (const page of ["404", "search", "workflows/index", "privacy", "terms"]) {
    const source = file(`../src/pages/${page}.astro`);
    assert.match(source, /<Layout\b[^>]*\bads=\{false\}/, page);
    assert.doesNotMatch(source, /<AdSlot\b/, page);
  }
  assert.match(privacy, /Google AdSense/);
  assert.match(privacy, /pagead2\.googlesyndication\.com/);
  assert.match(terms, /Google AdSense/);
  assert.match(ui, /adLabel:\s*"广告"/);
  assert.match(ui, /adLabel:\s*"Advertisement"/);
});

test("deploy workflow and README document AdSense variables", () => {
  const workflow = file("../../.github/workflows/deploy.yml");
  const readme = file("../README.md");
  const prepare = file("../scripts/prepare-pages.mjs");
  assert.match(workflow, /PUBLIC_ADSENSE_CLIENT:\s*ca-pub-9713065574581924/);
  assert.match(workflow, /PUBLIC_ADSENSE_SLOT_INLINE/);
  assert.match(readme, /Google AdSense/);
  assert.match(readme, /ca-pub-9713065574581924/);
  assert.match(prepare, /adsTxtBody/);
  assert.match(prepare, /readAdSenseConfig/);
});
