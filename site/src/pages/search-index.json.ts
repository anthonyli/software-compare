// SPDX-License-Identifier: Apache-2.0
import type { APIRoute } from "astro";
import { loadCatalog } from "../lib/load-data";
import { cleanPublicText } from "../lib/display";
import { tr, catPair, pricingEn } from "../i18n";
import { presentCatalog } from "../i18n/catalog-en";

export const prerender = true;

export const GET: APIRoute = () => {
  const products = loadCatalog().categories.flatMap((c) =>
    c.products.map((p) => {
      const summary = cleanPublicText(p.summary) || p.category_name;
      const names = catPair(c.slug, p.category_name);
      const shown = presentCatalog(summary);
      const lan = c.slug === "3d-print-slicers" ? p.features.lan_transfer : undefined;
      const lanNote = lan?.value === "yes" ? cleanPublicText(lan.note) : "";
      return {
        id: p.id,
        name: p.name,
        name_en: tr(p.name),
        // Retain the full description even if public-display cleanup removes a sentence.
        search_description: [...new Set([p.summary, tr(p.summary)])].filter(Boolean).join(" "),
        summary,
        summary_en: shown.original ? "" : shown.text || names.en,
        summary_original: shown.original || undefined,
        category_name: names.zh,
        category_name_en: names.en,
        href: p.href,
        pricing_model: p.pricing_model,
        pricing_model_en: pricingEn(p.pricing_model) || p.pricing_model,
        open_source: p.open_source,
        // Capability search must use a verified rating, not mentions in a description.
        ...(c.slug === "screenshot-tools" && p.features.scrolling_capture?.value === "yes"
          ? { scrolling_capture: true }
          : {}),
        ...(c.slug === "web-analytics" && p.features.self_host?.value === "yes"
          ? { web_analytics_self_hosted: true }
          : {}),
        ...(lan?.value === "yes"
          ? { slicer_lan_transfer: true, slicer_lan_note: lanNote, slicer_lan_note_en: tr(lanNote) }
          : {}),
      };
    }),
  );
  return new Response(JSON.stringify({ products }), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
