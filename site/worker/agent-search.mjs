// SPDX-License-Identifier: Apache-2.0
import { normalizeSearch, searchCatalog } from '../src/lib/search.mjs';

// These anchored patterns only recognize the verified self-hosting facet
// for web analytics. They do not drop additional filters or negation.
const topic = '(?:网站统计|网站分析)';
const deployment = '(?:自建|自托管|自行部署)';
const zhTask = new RegExp(
  `^(?:(?:请)?(?:帮我)?(?:找|推荐|列出|看看)(?:我|几个|一些)?\\s*|有没有\\s*)?(?:(?:支持|能|可)?${deployment}(?:的|\\s+)${topic}|${topic}\\s+(?:支持)?${deployment})(?:工具|软件|平台)?$`,
  'u',
);
const enTask = /^(?:(?:please )?(?:find|list|show|recommend)(?: me)?(?: some| a few)? )?(?:self[- ]hosted (?:web(?:site)? analytics)(?: tools| software| platforms?)?|(?:web(?:site)? analytics)(?: tools| software| platforms?)? (?:that (?:support|allows?) )?self[- ]host(?:ed|ing))$/u;

export function searchAgentCatalog(index, query, limit) {
  const task = normalizeSearch(query).replace(/[?？。.!！]+$/u, '').trim();
  if (zhTask.test(task) || enTask.test(task)) {
    return index.filter(({ item }) => item.web_analytics_self_hosted === true)
      .map(({ item }) => item)
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
      .slice(0, limit);
  }
  return searchCatalog(index, query, limit);
}
