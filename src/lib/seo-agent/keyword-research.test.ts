import { describe, expect, it } from "vitest";
import {
  classifySearchIntent,
  clusterKeywords,
  parseKeywordInput,
  runKeywordResearch,
} from "./keyword-research";
import type { SeoMarket } from "./types";

const india: SeoMarket = { scope: "country", countryCode: "IN", locale: "en-IN" };

describe("keyword import", () => {
  it("parses plain keywords and optional tab-separated metrics", () => {
    const result = parseKeywordInput("online chat rooms\t1200\t34\nmake friends online");
    expect(result.keywords).toHaveLength(2);
    expect(result.keywords[0]).toMatchObject({ keyword: "online chat rooms", monthlySearches: 1200, difficulty: 34 });
    expect(result.rejected).toHaveLength(0);
  });

  it("rejects broad, duplicate and invalid metric rows", () => {
    const result = parseKeywordInput("chat\nonline chat\nonline chat\t-2\t40\nmake friends\t10\t101");
    expect(result.keywords.map((item) => item.keyword)).toEqual(["online chat"]);
    expect(result.rejected).toHaveLength(3);
  });
});

describe("intent classification", () => {
  it("classifies community, transactional, navigational and informational terms", () => {
    expect(classifySearchIntent("chat rooms to make friends")).toBe("community");
    expect(classifySearchIntent("join online community")).toBe("transactional");
    expect(classifySearchIntent("Yaarzo official website")).toBe("navigational");
    expect(classifySearchIntent("how to make new friends")).toBe("informational");
    expect(classifySearchIntent("guide to online chat rooms")).toBe("informational");
    expect(classifySearchIntent("chat rooms to make friends")).toBe("community");
  });
});

describe("keyword clustering", () => {
  it("groups close variants with the same intent", () => {
    const parsed = parseKeywordInput("online chat rooms\nfree online chat rooms\nchat rooms online\nhow to make friends");
    const clusters = clusterKeywords(parsed.keywords, india);
    expect(clusters[0].keywords).toHaveLength(3);
    expect(clusters).toHaveLength(2);
  });

  it("keeps different intents in separate clusters", () => {
    const parsed = parseKeywordInput("online chat rooms\njoin online chat rooms");
    const clusters = clusterKeywords(parsed.keywords, india);
    expect(clusters).toHaveLength(2);
  });

  it("does not fabricate volume or difficulty metrics", () => {
    const result = runKeywordResearch("online chat rooms", india);
    expect(result.accepted[0].monthlySearches).toBeUndefined();
    expect(result.accepted[0].difficulty).toBeUndefined();
  });

  it("keeps market metadata on every cluster", () => {
    const clusters = clusterKeywords(parseKeywordInput("online chat rooms").keywords, india);
    expect(clusters[0].market).toEqual(india);
  });
});
