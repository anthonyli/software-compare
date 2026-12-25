// SPDX-License-Identifier: Apache-2.0
import { pdfGuide } from "./guide-pdf";
import { convertersGuide } from "./guide-converters";
import { getCategory } from "./load-data";
import { macSlug } from "./guide-routes";
import { adobeGuidePath } from "./guide-adobe-workflows";
export { guides, hubPath } from "./guide-routes";

// The Mac guide has its own interactive comparison. The other two use the task template.
export const mac = {
  category: "screen-recorders",
  slug: macSlug,
  shortcut: { zh: "Mac 录屏带声音", en: "Mac screen recording" },
  topic: { zh: "Mac 录屏", en: "Mac screen recording" },
  title: {
    zh: "Mac 免费录屏怎么选？对比系统声音、麦克风和水印",
    en: "Free Mac screen recorders with system audio and microphone support",
  },
  relatedIds: ["loom", "obs-studio", "quickrecorder", "kap"],
  picks: [
    { id: "obs-studio", task: { zh: "录一节带系统声音的课", en: "Record a lesson with desktop audio" } },
    { id: "quickrecorder", task: { zh: "录单个窗口和旁白", en: "Narrate a single window" } },
    { id: "kap", task: { zh: "把操作过程录成 GIF", en: "Capture a demo as a GIF" } },
  ],
};

export const topics = [pdfGuide, mac, convertersGuide].map(guide => {
  const category = getCategory(guide.category);
  if (!category) throw new Error(`Unknown guide category: ${guide.category}`);
  const choices = guide.picks.map(pick => {
    const product = category.products.find(p => p.id === pick.id);
    if (!product) throw new Error(`Missing ${guide.category} product: ${pick.id}`);
    return { product, task: pick.task };
  });
  return {
    category, choices, shortcut: guide.shortcut, title: guide.title, topic: guide.topic,
    path: `/guides/${guide.slug}/`, relatedIds: guide.relatedIds,
  };
});

// A multi-workflow guide can have a precise task link without being a single-category topic.
const photoshopMigration = {
  path: `${adobeGuidePath}#photoshop`,
  title: {
    zh: "换掉 Photoshop 前，先用 PSD 副本验证迁移",
    en: "Before switching from Photoshop: test a PSD copy",
  },
};

export function contextualGuide(categorySlug: string, productId?: string) {
  if (categorySlug !== "image-editors") return undefined;
  if (productId !== undefined && productId !== "adobe-photoshop") return undefined;
  return photoshopMigration;
}
