// SPDX-License-Identifier: Apache-2.0
// Normalize once per index, rather than rebuilding a large string on every keypress.
export function normalizeSearch(value) {
  return String(value ?? '').normalize('NFKC').toLowerCase().replace(/\s+/gu, ' ').trim();
}

// Ignore common separators for complete Latin names only. Do not apply this to
// descriptions, short technical names such as C++, or fuzzy partial matches.
function compactName(value) {
  if (!/^[a-z0-9 ._-]+$/.test(value)) return '';
  const compact = value.replace(/[ ._-]+/g, '');
  return compact.length >= 4 ? compact : '';
}

// Match only literal catalog URLs. This is string parsing; neither the URL
// search nor its results request or navigate to the supplied external address.
const SHARED_URL_HOSTS = new Set([
  'github.com', 'gitlab.com', 'codeberg.org', 'bitbucket.org', 'sourceforge.net',
  'apps.apple.com', 'play.google.com', 'marketplace.visualstudio.com', 'chromewebstore.google.com',
  'addons.mozilla.org', 'flathub.org', 'snapcraft.io', 'npmjs.com', 'pypi.org', 'crates.io',
]);
function catalogUrl(value) {
  const raw = String(value ?? '').trim();
  if (!raw || /\s|\\/u.test(raw)) return null;
  const full = /^https?:\/\//i.test(raw);
  if (!full && !/^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(raw)) return null;
  let url;
  try { url = new URL(full ? raw : 'https://' + raw); } catch { return null; }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
  const host = url.hostname.replace(/^www\./i, '') + (url.port ? ':' + url.port : '');
  let path = url.pathname.replace(/\/$/, '') || '/';
  // Repository identifiers on GitHub are case-insensitive. Do not treat a
  // release, issue, profile, or other subpage as the repository itself.
  if (host === 'github.com' && /^\/[^/]+\/[^/]+$/.test(path)) {
    path = path.replace(/\.git$/i, '').toLowerCase();
  }
  // Preserve identifiers and other nontracking parameters (including order).
  // Only known UTM parameters are discarded; preserve fragments as well.
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_[a-z0-9_]+$/i.test(key)) url.searchParams.delete(key);
  }
  const query = url.search;
  const fragment = url.hash;
  return { key: host + path + query + fragment, host, root: path === '/' && !query && !fragment,
    // Bare dotted product names (gpx.studio, space.ship) can still use name search.
    explicit: full || /[/?#]/.test(raw) };
}
function urlMatches(index, query) {
  const parsed = catalogUrl(query);
  if (!parsed) return null;
  const exact = index.filter(entry => entry.urls.includes(parsed.key));
  if (exact.length) return exact;
  // A home-domain lookup can locate a product whose official link is a
  // deeper page, only when the host has a single catalog product identity.
  // Shared repository/app-store hosts are never resolved at host level.
  if (parsed.root && !SHARED_URL_HOSTS.has(parsed.host)) {
    const byHost = index.filter(entry => entry.officialHost === parsed.host);
    if (byHost.length && byHost[0].id && byHost.every(entry => entry.id === byHost[0].id)) return byHost;
  }
  return parsed.explicit ? [] : null;
}

export function prepareSearchIndex(items) {
  return items.map(item => {
    const names = [item.name, item.name_en].map(normalizeSearch).filter(Boolean);
    const id = normalizeSearch(item.id);
    const official = catalogUrl(item.official_url);
    const urls = [...new Set([official, catalogUrl(item.github_url), catalogUrl(item.source_repo_url)].filter(Boolean).map(u => u.key))];
    const compactNames = [...new Set([...names, id].map(compactName).filter(Boolean))];
    const name = normalizeSearch(`${item.name || ''} ${item.name_en || ''}`);
    const category = normalizeSearch(`${item.category_name || ''} ${item.category_name_en || ''}`);
    const description = normalizeSearch(`${item.summary || ''} ${item.summary_en || ''} ${item.search_description || ''}`);
    const other = normalizeSearch(`${item.pricing_model || ''} ${item.pricing_model_en || ''} ${item.open_source ? '开源 open source oss' : ''}`);
    return { item, name, names, id, compactNames, category, description, other, urls, officialHost: official?.host,
      words: [...new Set(`${name} ${category} ${description}`.match(/[a-z0-9]+/g) || [])] };
  });
}

// At most one insertion/deletion/substitution or adjacent transposition.
// Only Latin words >=4 chars qualify; short names and Chinese remain substring matches.
export function oneEditAway(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  if (i === Math.min(a.length, b.length)) return true;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

// Exact task aliases only; normal keyword, product and typo search is unchanged.
const SCROLLING_CAPTURE_QUERIES = new Set([
  '长截图', '滚动截图', '滚动长截图',
  'scrolling screenshot', 'scrolling screenshots', 'scrolling capture',
]);

// Exact, verified compact email queries only. Preserve ordinary matches and
// existing inclusion questions; alias the entire query, never drop modifiers.
const COMPACT_MAIL_QUERIES = new Map([
  ['gmail邮件客户端', 'gmail 邮件客户端'],
  ['苹果邮件客户端', '苹果 邮件客户端'],
  ['邮件api', '邮件 api'],
]);

// Only handle explicit inclusion questions, and only after normal search misses.
function includedProductQuestion(normalized) {
  const chineseName = normalized.match(/^(?:这个\s*)?(.+?)\s*(?:这个\s*)?(?:有没有收录|有收录(?:吗|嘛|么|不)?|收录了(?:吗|嘛|么|不)?)\s*\??$/u)?.[1].trim() || '';
  if (chineseName) return chineseName;
  const postposedName = normalized.match(/^(?:这个\s*)?有收录\s*(.+?)\s*(?:吗|嘛|么)\s*\??$/u)?.[1].trim() || '';
  if (postposedName) return postposedName;
  const english = normalized.match(/^is (.+?) (?:listed|included)(?: (?:in|on) (?:the|this) (?:catalog|site))?\s*\??$/u)
    || normalized.match(/^is (.+?) in (?:the|this) catalog\s*\??$/u)
    || normalized.match(/^does (?:the|this) (?:catalog|site) (?:list|include) (.+?)\s*\??$/u);
  return english?.[1].trim() || '';
}

// The scrollable interactive preview accommodates broad categories without changing the API default.
export const SEARCH_PREVIEW_LIMIT = 24;

export function searchCatalog(index, query, limit = 12) {
  const normalized = normalizeSearch(query);
  if (!normalized || normalized.length > 200) return [];
  const matches = urlMatches(index, query);
  if (matches !== null) return matches.slice(0, limit).map(({ item }) => item);
  // Reject malformed explicitly pasted URLs rather than fuzzy-searching them.
  if (/^\s*[a-z][a-z0-9+.-]*:\/\//i.test(String(query))) return [];
  if (SCROLLING_CAPTURE_QUERIES.has(normalized)) {
    return index.filter(({ item }) => item.scrolling_capture === true)
      .sort((a, b) => a.item.name.localeCompare(b.item.name, 'zh-CN'))
      .slice(0, limit).map(({ item }) => item);
  }
  const tokens = [...new Set(normalized.split(' '))];
  const compact = compactName(normalized);
  const ranked = index.map(entry => {
    if (entry.names.includes(normalized)) return { item: entry.item, score: -2 };
    if (entry.id === normalized || (compact && entry.compactNames.includes(compact))) {
      return { item: entry.item, score: -1 };
    }
    let score = 0;
    for (const token of tokens) {
      if (entry.name === token || entry.name.startsWith(token)) continue;
      if (entry.name.includes(token)) { score += 1; continue; }
      if (entry.category.includes(token)) { score += 2; continue; }
      if (entry.description.includes(token)) { score += 3; continue; }
      if (entry.other.includes(token)) { score += 4; continue; }
      if (/^[a-z]{4,32}$/.test(token) && entry.words.some(word => word.length >= 4 && oneEditAway(token, word))) {
        score += 10; continue;
      }
      return null;
    }
    return { item: entry.item, score };
  }).filter(Boolean).sort((a, b) => a.score - b.score || a.item.name.localeCompare(b.item.name, 'zh-CN'));
  if (ranked.length) return ranked.slice(0, limit).map(entry => entry.item);
  const name = includedProductQuestion(normalized);
  if (!name) {
    const alias = COMPACT_MAIL_QUERIES.get(normalized);
    // Each target contains a space and is not an alias key: one bounded retry.
    return alias ? searchCatalog(index, alias, limit) : [];
  }
  const exact = index.filter(entry => entry.id === name || entry.names.includes(name));
  if (exact.length === 1) return [exact[0].item].slice(0, limit);
  // A single product may have multiple category URLs. Preserve those rows,
  // but never guess between distinct or missing identities.
  if (!exact.length || !exact[0].id || !exact.every(entry => entry.id === exact[0].id)) return [];
  return exact.slice(0, limit).map(entry => entry.item);
}
