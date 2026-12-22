// SPDX-License-Identifier: Apache-2.0

/** @param {unknown} raw */
export function normalizeAdSenseClient(raw) {
  if (raw == null) return null;
  const value = String(raw).trim();
  if (!/^ca-pub-\d{8,20}$/.test(value)) return null;
  return value;
}

/** @param {string} client ca-pub-… */
export function adsensePublisherId(client) {
  return client.replace(/^ca-/, "");
}

/** @param {unknown} raw */
export function normalizeAdSenseSlot(raw) {
  if (raw == null) return null;
  const value = String(raw).trim();
  if (!/^\d{6,20}$/.test(value)) return null;
  return value;
}

/**
 * @param {Record<string, string | undefined>} [env]
 * @returns {{
 *   enabled: boolean,
 *   client: string | null,
 *   publisherId: string | null,
 *   slotInline: string | null,
 * }}
 */
export function readAdSenseConfig(env = process.env) {
  const client = normalizeAdSenseClient(env.PUBLIC_ADSENSE_CLIENT);
  const slotInline = normalizeAdSenseSlot(env.PUBLIC_ADSENSE_SLOT_INLINE);
  return {
    enabled: client != null,
    client,
    publisherId: client ? adsensePublisherId(client) : null,
    slotInline,
  };
}

/** @param {string} publisherId pub-… */
export function adsTxtBody(publisherId) {
  return `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`;
}
