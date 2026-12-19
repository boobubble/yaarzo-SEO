import type { SeoMarket, SeoSearchIntent } from "./types";

export interface ImportedKeyword {
  keyword: string;
  monthlySearches?: number;
  difficulty?: number;
  source: "manual" | "keyword_provider" | "search_console";
}

export interface KeywordCluster {
  id: string;
  label: string;
  intent: SeoSearchIntent;
  market: SeoMarket;
  keywords: ImportedKeyword[];
  primaryKeyword: string;
  confidence: "high" | "medium" | "low";
}

export interface KeywordResearchResult {
  accepted: ImportedKeyword[];
  rejected: Array<{ value: string; reason: string }>;
  clusters: KeywordCluster[];
}

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "best", "for", "from", "in", "is", "near", "of",
  "on", "the", "to", "with", "ka", "ki", "ke", "mein", "hai", "hain",
]);

export function normalizeResearchKeyword(value: string): string {
  return value.normalize("NFKC").toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

function tokens(value: string): string[] {
  return normalizeResearchKeyword(value).split(" ").filter((token) => token && !STOP_WORDS.has(token));
}

/** Parse one keyword per line. Optional tab-separated columns: keyword, volume, difficulty. */
export function parseKeywordInput(raw: string): {
  keywords: ImportedKeyword[];
  rejected: Array<{ value: string; reason: string }>;
} {
  const keywords: ImportedKeyword[] = [];
  const rejected: Array<{ value: string; reason: string }> = [];
  const seen = new Set<string>();

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const [rawKeyword = "", rawVolume = "", rawDifficulty = ""] = line.split("\t");
    const keyword = rawKeyword.trim();
    const normalized = normalizeResearchKeyword(keyword);
    if (tokens(keyword).length < 2) {
      rejected.push({ value: keyword, reason: "Use at least two meaningful words." });
      continue;
    }
    if (seen.has(normalized)) {
      rejected.push({ value: keyword, reason: "Duplicate keyword in this import." });
      continue;
    }
    const monthlySearches = rawVolume.trim() ? Number(rawVolume.trim()) : undefined;
    const difficulty = rawDifficulty.trim() ? Number(rawDifficulty.trim()) : undefined;
    if (monthlySearches !== undefined && (!Number.isInteger(monthlySearches) || monthlySearches < 0)) {
      rejected.push({ value: keyword, reason: "Search volume must be a non-negative whole number." });
      continue;
    }
    if (difficulty !== undefined && (!Number.isFinite(difficulty) || difficulty < 0 || difficulty > 100)) {
      rejected.push({ value: keyword, reason: "Difficulty must be between 0 and 100." });
      continue;
    }
    seen.add(normalized);
    keywords.push({
      keyword,
      ...(monthlySearches !== undefined ? { monthlySearches } : {}),
      ...(difficulty !== undefined ? { difficulty } : {}),
      source: "manual",
    });
  }

  return { keywords, rejected };
}

export function classifySearchIntent(keyword: string): SeoSearchIntent {
  const value = normalizeResearchKeyword(keyword);
  if (/\b(sign up|signup|join|register|download|login|log in|create account)\b/.test(value)) return "transactional";
  if (/\b(yaarzo|official|website|app)\b/.test(value)) return "navigational";
  if (/\b(community|communities|chat|chatroom|chat room|friends|friend making|meet people|group)\b/.test(value)) return "community";
  return "informational";
}

function similarity(left: string, right: string): number {
  const a = new Set(tokens(left));
  const b = new Set(tokens(right));
  if (!a.size || !b.size) return 0;
  let common = 0;
  for (const token of a) if (b.has(token)) common++;
  return common / (a.size + b.size - common);
}

function sameMarket(a: SeoMarket, b: SeoMarket): boolean {
  return a.scope === b.scope &&
    (a.countryCode ?? "") === (b.countryCode ?? "") &&
    (a.cityName ?? "") === (b.cityName ?? "") &&
    a.locale.toLowerCase() === b.locale.toLowerCase();
}

function clusterLabel(keyword: string): string {
  return tokens(keyword).slice(0, 4).join(" ") || keyword;
}

/**
 * Deterministic lexical clustering. It does not call a search provider and
 * must not be interpreted as measured search volume, SERP similarity or demand.
 */
export function clusterKeywords(
  keywords: readonly ImportedKeyword[],
  market: SeoMarket,
  similarityThreshold = 0.34,
): KeywordCluster[] {
  const items = keywords.filter((item) => tokens(item.keyword).length >= 2);
  const parents = items.map((_, index) => index);
  const find = (value: number): number => {
    if (parents[value] !== value) parents[value] = find(parents[value]);
    return parents[value];
  };
  const union = (left: number, right: number) => {
    const a = find(left);
    const b = find(right);
    if (a !== b) parents[b] = a;
  };

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const intentA = classifySearchIntent(items[i].keyword);
      const intentB = classifySearchIntent(items[j].keyword);
      const shared = similarity(items[i].keyword, items[j].keyword);
      if (intentA === intentB && shared >= similarityThreshold) union(i, j);
    }
  }

  const groups = new Map<number, ImportedKeyword[]>();
  items.forEach((item, index) => {
    const root = find(index);
    groups.set(root, [...(groups.get(root) ?? []), item]);
  });

  return [...groups.values()]
    .map((group) => {
      const ordered = [...group].sort((a, b) => {
        const volumeA = a.monthlySearches ?? -1;
        const volumeB = b.monthlySearches ?? -1;
        return volumeB - volumeA || b.keyword.length - a.keyword.length;
      });
      const intent = classifySearchIntent(ordered[0].keyword);
      const pairScores: number[] = [];
      for (let i = 0; i < group.length; i++) {
        for (let j = i + 1; j < group.length; j++) pairScores.push(similarity(group[i].keyword, group[j].keyword));
      }
      const average = pairScores.length ? pairScores.reduce((sum, score) => sum + score, 0) / pairScores.length : 1;
      return {
        id: normalizeResearchKeyword(ordered[0].keyword).replace(/ /g, "-"),
        label: clusterLabel(ordered[0].keyword),
        intent,
        market,
        keywords: ordered,
        primaryKeyword: ordered[0].keyword,
        confidence: average >= 0.55 ? "high" : average >= 0.34 ? "medium" : "low",
      } satisfies KeywordCluster;
    })
    .sort((a, b) => b.keywords.length - a.keywords.length || a.label.localeCompare(b.label));
}

export function runKeywordResearch(raw: string, market: SeoMarket): KeywordResearchResult {
  const parsed = parseKeywordInput(raw);
  return {
    accepted: parsed.keywords,
    rejected: parsed.rejected,
    clusters: clusterKeywords(parsed.keywords, market),
  };
}
