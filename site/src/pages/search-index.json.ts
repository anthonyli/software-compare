// SPDX-License-Identifier: Apache-2.0
import type { APIRoute } from "astro";
import { loadCatalog } from "../lib/load-data";
import { cleanPublicText } from "../lib/display";
import { tr, catPair, pricingEn } from "../i18n";
import { presentCatalog } from "../i18n/catalog-en";
import { loadRoleWorkflows } from "../lib/role-workflows";

export const prerender = true;

export const GET: APIRoute = () => {
  const products = loadCatalog().categories.flatMap((c) =>
    c.products.map((p) => {
      const summary = cleanPublicText(p.summary) || p.category_name;
      const names = catPair(c.slug, p.category_name);
      const lan = c.slug === "3d-print-slicers" ? p.features.lan_transfer : undefined;
      const lanNote = lan?.value === "yes" ? cleanPublicText(lan.note) : "";
      return {
        id: p.id,
        name: p.name,
        name_en: tr(p.name),
        // Retain the full description even if public-display cleanup removes a sentence.
        search_description: [...new Set([p.summary, tr(p.summary),
          c.slug === "team-project-management" ? (p.features.self_host?.value === "yes"
            ? "开源自建项目管理 自建团队项目管理 open-source self-hosted project management"
            : "云端团队项目管理 cloud team project management") : "",
          c.slug === "content-management-systems" ? (p.category_variant === "site"
            ? "网站内容管理 网站 CMS Website CMS"
            : "Headless CMS 无头内容管理 API-first") : "",
          c.slug === "artifact-registries" ? (p.category_variant === "oci-registry"
            ? "自建 OCI 镜像与制品仓库 Container registry Docker OCI"
            : "软件包与二进制制品仓库 Package artifact repository") : "",
        ])].filter(Boolean).join(" "),
        summary,
        summary_en: presentCatalog(summary) || names.en,
        category_name: names.zh,
        category_name_en: names.en,
        href: p.href,
        official_url: p.official_url,
        github_url: p.github_url,
        source_repo_url: p.source_repo_url,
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
  // Reuse only the two explicitly supported public workflow steps. Match
  // category as well as role so products shared across categories keep the right link.
  const selected = new Map([["researcher", "webpage-archiving"], ["podcaster", "audio-recorders"]]);
  const workflow_tasks = loadRoleWorkflows().flatMap((role) =>
    role.steps.filter((step) => selected.get(role.slug) === step.category.slug).map((step) => ({
      queries: [step.title.zh, step.title.en],
      hrefs: step.products.map((product) => product.href),
    })),
  );
  return new Response(JSON.stringify({ products, workflow_tasks }), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
