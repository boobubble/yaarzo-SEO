import { describe, expect, it } from "vitest";
import { parseKeywordInput, clusterKeywords } from "./keyword-research";
import { planCandidatesFromClusters } from "./research-to-candidates";

const india = { scope: "country" as const, countryCode: "IN", locale: "en-IN" };

describe("research to page candidate planning", () => {
  it("creates one page candidate per researched cluster and preserves metrics and market", () => {
    const imported = parseKeywordInput("online chat rooms\t1200\t34\nfree online chat rooms\t600\t28");
    const clusters = clusterKeywords(imported.keywords, india);
    const plan = planCandidatesFromClusters(clusters);

    expect(plan.selectedCount).toBe(1);
    expect(plan.candidates[0]).toMatchObject({
      keyword: "online chat rooms",
      topic: "online chat rooms",
      searchIntent: "community",
      market: india,
      monthlySearches: 1200,
      difficulty: 34,
      source: "manual",
      status: "needs_brief",
    });
  });

  it("keeps separate intents as separate page opportunities", () => {
    const imported = parseKeywordInput("online chat rooms\njoin online chat rooms");
    const plan = planCandidatesFromClusters(clusterKeywords(imported.keywords, india));
    expect(plan.selectedCount).toBe(2);
  });

  it("honours the requested inventory limit", () => {
    const imported = parseKeywordInput("online chat rooms\nmake friends online\nchat room games");
    const plan = planCandidatesFromClusters(clusterKeywords(imported.keywords, india), 1);
    expect(plan.selectedCount).toBe(1);
    expect(plan.rejected).toHaveLength(2);
  });

  it("does not invent metrics when keyword sources did not provide them", () => {
    const imported = parseKeywordInput("online chat rooms");
    const plan = planCandidatesFromClusters(clusterKeywords(imported.keywords, india));
    expect(plan.candidates[0]?.monthlySearches).toBeUndefined();
    expect(plan.candidates[0]?.difficulty).toBeUndefined();
  });
});
