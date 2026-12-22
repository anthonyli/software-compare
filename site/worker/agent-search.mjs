// SPDX-License-Identifier: Apache-2.0
import { normalizeSearch, searchCatalog } from '../src/lib/search.mjs';

// Anchored patterns only recognize specific verified facets.
// They do not drop additional filters or negation.
const topic = '(?:网站统计|网站分析)';
const deployment = '(?:自建|自托管|自行部署)';
const zhTask = new RegExp(
  `^(?:(?:请)?(?:帮我)?(?:找|推荐|列出|看看)(?:我|几个|一些)?\\s*|有没有\\s*)?(?:(?:支持|能|可)?${deployment}(?:的|\\s+)${topic}|${topic}\\s+(?:支持)?${deployment})(?:工具|软件|平台)?$`,
  'u',
);
const enTask = /^(?:(?:please )?(?:find|list|show|recommend)(?: me)?(?: some| a few)? )?(?:self[- ]hosted (?:web(?:site)? analytics)(?: tools| software| platforms?)?|(?:web(?:site)? analytics)(?: tools| software| platforms?)? (?:that (?:support|allows?) )?self[- ]host(?:ed|ing))$/u;

const zhSlicerLan = /^(?:(?:请)?(?:帮我)?(?:找|推荐|列出|看看)(?:我|几个|一些)?\s*|有没有\s*)?(?:支持|可以|可)\s*局域网传输\s*的\s*3d\s*打印\s*切片(?:器|软件|工具)?$/u;
const enSlicerLan = /^(?:(?:please )?(?:find|list|show|recommend)(?: me)?(?: some| a few)? )?3d[ -]print(?:ing)? slicers? (?:that (?:support|supports) lan transfer|with lan transfer)$/u;

function normalizedTask(query) {
  return normalizeSearch(query).replace(/[?？。.!！]+$/u, '').trim();
}

export function isSlicerLanQuery(query) {
  const task = normalizedTask(query);
  return zhSlicerLan.test(task) || enSlicerLan.test(task);
}

export function searchAgentCatalog(index, query, limit, workflowTasks = []) {
  const task = normalizedTask(query);
  if (zhTask.test(task) || enTask.test(task)) {
    return index.filter(({ item }) => item.web_analytics_self_hosted === true)
      .map(({ item }) => item)
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
      .slice(0, limit);
  }
  if (isSlicerLanQuery(task)) {
    return index.filter(({ item }) => item.slicer_lan_transfer === true)
      .map(({ item }) => item)
      .sort((a, b) => a.name.localeCompare(b.name, 'zh-CN'))
      .slice(0, limit);
  }
  const keywordResults = searchCatalog(index, query, limit);
  const role = workflowTasks.find(candidate =>
    Array.isArray(candidate?.queries) && candidate.queries.some(title => normalizedTask(title) === task) &&
    Array.isArray(candidate.hrefs),
  );
  if (!role) return keywordResults;

  const byHref = new Map(index.map(({ item }) => [item.href, item]));
  const unique = new Map();
  for (const item of [...role.hrefs.map(href => byHref.get(href)), ...keywordResults]) {
    if (item && !unique.has(item.href)) unique.set(item.href, item);
  }
  return [...unique.values()].slice(0, limit);
}
