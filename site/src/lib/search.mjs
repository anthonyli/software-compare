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

export function prepareSearchIndex(items) {
  return items.map(item => {
    const names = [item.name, item.name_en].map(normalizeSearch).filter(Boolean);
    const id = normalizeSearch(item.id);
    const compactNames = [...new Set([...names, id].map(compactName).filter(Boolean))];
    const name = normalizeSearch(`${item.name || ''} ${item.name_en || ''}`);
    const category = normalizeSearch(`${item.category_name || ''} ${item.category_name_en || ''}`);
    const description = normalizeSearch(`${item.summary || ''} ${item.summary_en || ''} ${item.search_description || ''}`);
    const other = normalizeSearch(`${item.pricing_model || ''} ${item.pricing_model_en || ''} ${item.open_source ? '开源 open source oss' : ''}`);
    return { item, name, names, id, compactNames, category, description, other,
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

export function searchCatalog(index, query, limit = 12) {
  const normalized = normalizeSearch(query);
  if (!normalized || normalized.length > 200) return [];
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
