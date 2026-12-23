import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = p => readFileSync(new URL(p, import.meta.url), "utf8");

test("TaoSheng separates current source-available license from historical MIT", () => {
  const p = JSON.parse(read("../../categories/ai-memory.json")).products.find(p => p.id === "taosheng");
  const en = JSON.parse(read("../src/i18n/taosheng-license-en.json"));
  assert.equal(p.open_source, false);
  assert.equal(p.license, "FSL-1.1-MIT");
  assert.equal(p.latest_release, "v0.9.0");
  assert.equal(p.latest_release_date, "2026-12-23");
  assert.ok(p.sources.includes("https://github.com/0xCoach/TaoSheng/blob/v0.9.0/LICENSE.md"));
  assert.match(p.price_summary, /v0\.3\.1 及之前为 MIT/);
  assert.match(p.price_summary, /满两年/);
  assert.match(p.price_summary, /竞争性用途/);
  assert.ok(p.sources.some(url => /c1f25f2cb1eaf63cccb14c15f977e39210e60b0b\/NOTICE\.md$/.test(url)));
  assert.ok(p.sources.some(url => /c1f25f2cb1eaf63cccb14c15f977e39210e60b0b\/LICENSE\.md$/.test(url)));
  assert.match(en[p.price_summary], /not all commercial use/);
  assert.ok(en[p.pricing_model]);
  assert.ok(read("../src/i18n/index.ts").includes("...taoShengLicenseEn"));
});
