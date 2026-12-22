// SPDX-License-Identifier: Apache-2.0
import type { APIRoute } from "astro";
import { adsTxtBody, readAdSenseConfig } from "../lib/adsense.mjs";

export const GET: APIRoute = () => {
  const adsense = readAdSenseConfig({
    PUBLIC_ADSENSE_CLIENT: import.meta.env.PUBLIC_ADSENSE_CLIENT,
    PUBLIC_ADSENSE_SLOT_INLINE: import.meta.env.PUBLIC_ADSENSE_SLOT_INLINE,
  });
  if (!adsense.publisherId) {
    return new Response("Not Found\n", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  }
  return new Response(adsTxtBody(adsense.publisherId), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
