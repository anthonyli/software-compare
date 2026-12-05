// SPDX-License-Identifier: Apache-2.0
// Present catalog facts in English without inventing wording.
// Reviewed sentences stay as written. Missing or mixed text fails closed to
// the Chinese source. A closed list of already-used words may only regain a
// missing space ("yearpromotion" → "year promotion").
import { tr } from "./index";

const CJK = /[\u4e00-\u9fff]/;
const FULLWIDTH = /[（）＜＞［］｛｝，。；：、]/;
const LABEL = "Chinese original";

// Pieces already used as words in reviewed English. Insert a space only when
// they were concatenated. Order does not matter; each pass takes one seam.
const JOINS: ReadonlyArray<readonly [string, string]> = [
  ["year", "promotion"],
  ["personal", "annual"],
  ["annual", "subscription"],
  ["hosted", "server"],
  ["line", "password"],
  ["password", "manager"],
  ["site", "positioned"],
  ["listed", "forms"],
  ["forms", "edit"],
  ["annotate", "highlight"],
  ["format", "convert"],
  ["repository", "collaboration"],
  ["paid", "app"],
  ["personal", "use"],
  ["source", "project"],
  ["official", "paywall"],
  ["unlimited", "recording"],
  ["paid", "edit"],
  ["edit", "features"],
  ["features", "export"],
  ["export", "with"],
  ["recording", "tool"],
  ["recording", "duration"],
  ["line", "screen"],
  ["screen", "recording"],
  ["overlay", "interface"],
  ["timeline", "edit"],
  ["local", "features"],
  ["open", "source"],
  ["free", "open"],
  ["as", "free"],
  ["emphasizes", "no"],
  ["scrolling", "screenshot"],
  ["confirmed", "built"],
  ["built", "in"],
  ["command", "line"],
  ["seen", "watermark"],
  ["not", "seen"],
  ["also", "has"],
  ["has", "scrolling"],
];

const PIECES = [...new Set(JOINS.flat())].sort((a, b) => b.length - a.length);

function hasJoin(lower: string): boolean {
  return JOINS.some(([left, right]) => lower.includes(left + right));
}

/**
 * Split a run only when it is entirely a chain of known glue pieces.
 * "yearpromotion" splits; "information" and "self-hostable" do not.
 */
function splitJoins(run: string): string {
  const lower = run.toLowerCase();
  if (!hasJoin(lower)) return run;
  const memo = new Map<number, string[] | null>();
  const walk = (index: number): string[] | null => {
    if (index === lower.length) return [];
    if (memo.has(index)) return memo.get(index) ?? null;
    for (const piece of PIECES) {
      if (!lower.startsWith(piece, index)) continue;
      const rest = walk(index + piece.length);
      if (!rest) continue;
      const found = [run.slice(index, index + piece.length), ...rest];
      memo.set(index, found);
      return found;
    }
    memo.set(index, null);
    return null;
  };
  const parts = walk(0);
  if (!parts || parts.length < 2) return run;
  return parts.join(" ");
}

/** Mechanical spacing and fullwidth punctuation only. Does not change words. */
export function repairCatalogEnglish(input: string): string {
  if (!input || CJK.test(input)) return input;
  let text = input
    .replace(/([A-Za-z0-9])（/g, "$1 (")
    .replace(/（/g, "(")
    .replace(/）/g, ")")
    .replace(/，/g, ", ")
    .replace(/。/g, ". ")
    .replace(/；/g, "; ")
    .replace(/：/g, ": ")
    .replace(/、/g, ", ");
  text = text.replace(/[A-Za-z][A-Za-z'-]*/g, (run) => {
    if (!run.includes("-")) return splitJoins(run);
    return run.split("-").map((part) => splitJoins(part)).join("-");
  });
  text = text
    .replace(/([,;])(?=[A-Za-z])/g, "$1 ")
    .replace(/([A-Za-z]):(?=[A-Za-z])/g, "$1: ")
    .replace(/\s{2,}/g, " ")
    .trim();
  return text;
}

function stillGlued(text: string): boolean {
  if (FULLWIDTH.test(text) || CJK.test(text)) return true;
  for (const run of text.match(/[A-Za-z][A-Za-z'-]*/g) || []) {
    for (const part of run.split("-")) {
      if (hasJoin(part.toLowerCase())) return true;
    }
  }
  return false;
}

export type CatalogPresentation = {
  /** English to show, or the Chinese source when English is missing or mixed. */
  text: string;
  /** True when the Chinese source is shown because no clean English exists. */
  original: boolean;
};

/**
 * English for one catalog fact.
 * Pass `translated` for an explicit string. Otherwise the reviewed dictionary
 * is used. Nothing is invented: missing and mixed text keep the Chinese source.
 */
export function presentCatalog(source: string | null | undefined, translated?: string | null): CatalogPresentation {
  const zh = source == null ? "" : String(source);
  const en = translated == null ? tr(zh) : String(translated);
  if (!en) return { text: "", original: false };
  if (CJK.test(en)) return { text: CJK.test(zh) ? zh : en, original: true };
  const repaired = repairCatalogEnglish(en);
  if (stillGlued(repaired)) {
    return { text: CJK.test(zh) ? zh : repaired, original: CJK.test(zh) };
  }
  return { text: repaired, original: false };
}

export function catalogEn(source: string | null | undefined): string {
  const presented = presentCatalog(source);
  return presented.original ? `${LABEL}: ${presented.text}` : presented.text;
}

export const CHINESE_ORIGINAL_LABEL = LABEL;
