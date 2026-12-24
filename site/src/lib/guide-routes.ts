// SPDX-License-Identifier: Apache-2.0
import { pdfGuide } from "./guide-pdf";
import { convertersGuide } from "./guide-converters";
import { adobeGuideSlug } from "./guide-adobe-workflows";

// Shared by the static routes and sitemap config. Keep catalog loading out of Astro config.
export const hubPath = "/free-alternatives/";
export const macSlug = "mac-free-screen-recorders";
export const guides = [pdfGuide, convertersGuide];
export const guidePairs = [
  hubPath,
  ...[macSlug, ...guides.map(guide => guide.slug), adobeGuideSlug].map(slug => `/guides/${slug}/`),
].map(zh => ({ "zh-CN": zh, en: `/en${zh}` }));
