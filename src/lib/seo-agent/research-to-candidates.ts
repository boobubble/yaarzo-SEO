import { planSeoCandidates, type SeoCandidatePlan } from "./candidate-planner";
import type { KeywordCluster } from "./keyword-research";

/**
 * Converts researched keyword clusters into page opportunities.
 * A cluster yields at most one candidate, using its suggested primary keyword.
 * This does not generate content, persist records, or approve/publish pages.
 */
export function planCandidatesFromClusters(
  clusters: readonly KeywordCluster[],
  requestedLimit = 2_000,
): SeoCandidatePlan {
  return planSeoCandidates(
    clusters.map((cluster) => {
      const primary = cluster.keywords.find((item) => item.keyword === cluster.primaryKeyword) ?? cluster.keywords[0];
      return {
        keyword: cluster.primaryKeyword,
        topic: cluster.label,
        searchIntent: cluster.intent,
        market: cluster.market,
        ...(primary?.monthlySearches !== undefined ? { monthlySearches: primary.monthlySearches } : {}),
        ...(primary?.difficulty !== undefined ? { difficulty: primary.difficulty } : {}),
        source: primary?.source === "search_console"
          ? "search_console"
          : primary?.source === "keyword_provider"
            ? "keyword_provider"
            : "manual",
      };
    }),
    [],
    requestedLimit,
  );
}
