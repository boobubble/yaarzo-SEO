import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Activity,
  Bot,
  FileSearch,
  Gauge,
  LockKeyhole,
  Search,
  ShieldCheck,
  Workflow,
  Layers3,
  Sparkles,
} from "lucide-react";
import { runKeywordResearch, type KeywordResearchResult } from "../lib/seo-agent/keyword-research";
import { planCandidatesFromClusters } from "../lib/seo-agent/research-to-candidates";
import type { SeoCandidatePlan } from "../lib/seo-agent/candidate-planner";

export const Route = createFileRoute("/")({
  component: DashboardPage,
});

const phases = [
  {
    title: "Research & clustering",
    detail: "Manual keyword intake, intent classification and lexical clustering are available. Search-volume providers are not connected.",
    icon: Search,
    state: "Local engine ready",
  },
  {
    title: "Content drafting",
    detail: "AI drafting stays disabled until server-side credentials and budget limits are configured.",
    icon: Bot,
    state: "Planned",
  },
  {
    title: "Quality gate",
    detail: "Deterministic checks for uniqueness, evidence, thin content and cannibalization are in the codebase.",
    icon: ShieldCheck,
    state: "Foundation added",
  },
  {
    title: "Publishing & monitoring",
    detail: "No pages are published and no Search Console property is connected.",
    icon: Activity,
    state: "Disabled",
  },
];

const markets = [
  { code: "IN", locale: "en-IN", label: "India" },
  { code: "PK", locale: "en-PK", label: "Pakistan" },
  { code: "US", locale: "en-US", label: "United States" },
  { code: "GB", locale: "en-GB", label: "United Kingdom" },
  { code: "CA", locale: "en-CA", label: "Canada" },
  { code: "AU", locale: "en-AU", label: "Australia" },
];

function DashboardPage() {
  const [keywordText, setKeywordText] = useState("");
  const [marketCode, setMarketCode] = useState("IN");
  const [result, setResult] = useState<KeywordResearchResult | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const [candidatePlan, setCandidatePlan] = useState<SeoCandidatePlan | null>(null);
  const selectedMarket = markets.find((market) => market.code === marketCode) ?? markets[0];

  function createPageCandidates() {
    if (!result) return;
    setCandidatePlan(planCandidatesFromClusters(result.clusters));
  }

  function analyzeKeywords() {
    const next = runKeywordResearch(keywordText, {
      scope: "country",
      countryCode: selectedMarket.code,
      locale: selectedMarket.locale,
    });
    setResult(next);
    setCandidatePlan(null);
    setHasRun(true);
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">Y</div>
          <div>
            <strong>YAARZO</strong>
            <span>SEO OPERATIONS</span>
          </div>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <a className="nav-item active" href="#overview"><Gauge size={17} /> Overview</a>
        <a className="nav-item" href="#research"><FileSearch size={17} /> Research queue</a>
        <a className="nav-item" href="#pipeline"><Workflow size={17} /> Content pipeline</a>
        <div className="sidebar-footer">
          <LockKeyhole size={15} />
          <span>Private operations workspace</span>
        </div>
      </aside>

      <section className="main-panel" id="overview">
        <header className="topbar">
          <div>
            <div className="eyebrow">YAARZO / INTERNAL TOOLING</div>
            <h1>SEO Agent</h1>
            <p className="muted">Research, validate and grow organic discovery with controlled automation.</p>
          </div>
          <div className="status-pill"><span className="status-dot" /> Research engine ready</div>
        </header>

        <section className="hero-card">
          <div className="hero-copy">
            <div className="eyebrow purple">AUTONOMOUS SEO WORKFLOW</div>
            <h2>Build useful pages.<br /><span>Not page-count noise.</span></h2>
            <p>Target inventory is 1,500–2,000 qualified landing pages. Every opportunity must have distinct intent and real Yaarzo value before it can move forward.</p>
          </div>
          <div className="hero-orbit" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit-core"><Bot size={34} /></div>
          </div>
        </section>

        <section className="metric-grid" aria-label="SEO agent status">
          <div className="metric-card"><span>Target inventory</span><strong>1,500–2,000</strong><small>Qualified pages only</small></div>
          <div className="metric-card"><span>Research candidates</span><strong>{result?.accepted.length ?? "—"}</strong><small>{result ? "Imported keywords" : "Run a keyword analysis"}</small></div>
          <div className="metric-card"><span>Keyword clusters</span><strong>{result?.clusters.length ?? "—"}</strong><small>Grouped by intent and lexical overlap</small></div>
          <div className="metric-card"><span>Published by agent</span><strong>0</strong><small>Publishing disabled</small></div>
        </section>

        <section className="research-workspace" id="research">
          <div className="section-heading">
            <div><div className="eyebrow">PHASE 01 / KEYWORD INTELLIGENCE</div><h2>Research & clustering</h2></div>
            <span className="phase-state ready">Local engine ready</span>
          </div>
          <div className="research-grid">
            <div className="research-input-panel">
              <label htmlFor="market-select">Target market</label>
              <select id="market-select" value={marketCode} onChange={(event) => setMarketCode(event.target.value)}>
                {markets.map((market) => <option key={market.code} value={market.code}>{market.label} · {market.locale}</option>)}
              </select>
              <label htmlFor="keyword-input">Keyword list</label>
              <textarea
                id="keyword-input"
                rows={10}
                value={keywordText}
                onChange={(event) => setKeywordText(event.target.value)}
                placeholder={"online chat rooms\nfree online chat rooms\nmake friends online\nchat with new people\njoin online community"}
              />
              <p className="input-hint">One keyword per line. Optional tab-separated columns: keyword, monthly searches, difficulty (0–100).</p>
              <button className="primary-action" type="button" onClick={analyzeKeywords} disabled={!keywordText.trim()}>
                <Sparkles size={16} /> Analyze keywords
              </button>
            </div>
            <div className="research-info-panel">
              <div className="info-icon"><Layers3 size={20} /></div>
              <h3>What this engine does</h3>
              <ul>
                <li>Normalizes and deduplicates imported terms.</li>
                <li>Classifies informational, community, transactional and navigational intent.</li>
                <li>Groups related phrases using deterministic lexical similarity.</li>
                <li>Preserves market and any metrics supplied in the import.</li>
              </ul>
              <div className="provider-note"><strong>No external provider connected</strong><span>Search volume and keyword difficulty are never guessed. Connect a provider in a later phase to obtain measured metrics.</span></div>
            </div>
          </div>

          {hasRun && result && (
            <div className="research-results" aria-live="polite">
              <div className="results-summary">
                <div><strong>{result.accepted.length}</strong><span>accepted</span></div>
                <div><strong>{result.clusters.length}</strong><span>clusters</span></div>
                <div><strong>{result.rejected.length}</strong><span>rejected rows</span></div>
              </div>
              {result.clusters.length > 0 ? (
                <div className="cluster-grid">
                  {result.clusters.map((cluster) => (
                    <article className="cluster-card" key={cluster.id}>
                      <div className="cluster-card-top">
                        <span className="cluster-intent">{cluster.intent}</span>
                        <span className="cluster-confidence">{cluster.confidence} confidence</span>
                      </div>
                      <h3>{cluster.label}</h3>
                      <p className="cluster-primary">Suggested primary: <strong>{cluster.primaryKeyword}</strong></p>
                      <ul>
                        {cluster.keywords.map((item) => (
                          <li key={item.keyword}>
                            <span>{item.keyword}</span>
                            <small>{item.monthlySearches !== undefined ? `${item.monthlySearches.toLocaleString()} searches` : "volume unknown"}{item.difficulty !== undefined ? ` · KD ${item.difficulty}` : ""}</small>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              ) : <p className="empty-state">No usable keywords found. Add at least two meaningful words per line.</p>}
              {result.rejected.length > 0 && (
                <div className="rejected-list">
                  <strong>Rows not imported</strong>
                  {result.rejected.map((item, index) => <p key={`${item.value}-${index}`}>{item.value || "(blank)"} — {item.reason}</p>)}
                </div>
              )}
              <div className="candidate-action-row">
                <button className="primary-action" type="button" onClick={createPageCandidates} disabled={result.clusters.length === 0}>
                  <Layers3 size={16} /> Create page candidates
                </button>
                <span>Creates one proposal per keyword cluster. Nothing is approved or published.</span>
              </div>
              {candidatePlan && (
                <section className="candidate-plan" aria-live="polite">
                  <div className="candidate-plan-heading">
                    <div><div className="eyebrow">PHASE 02 / PAGE OPPORTUNITIES</div><h3>Page candidate plan</h3></div>
                    <span className="phase-state ready">{candidatePlan.selectedCount} proposals</span>
                  </div>
                  <div className="results-summary">
                    <div><strong>{candidatePlan.selectedCount}</strong><span>selected</span></div>
                    <div><strong>{candidatePlan.rejected.length}</strong><span>rejected</span></div>
                    <div><strong>{candidatePlan.requestedLimit.toLocaleString()}</strong><span>inventory cap</span></div>
                  </div>
                  {candidatePlan.candidates.length > 0 ? (
                    <div className="candidate-list">
                      {candidatePlan.candidates.map((candidate) => (
                        <article className="candidate-row" key={candidate.planningKey}>
                          <div className="candidate-main">
                            <strong>{candidate.keyword}</strong>
                            <span>{candidate.topic} · {candidate.searchIntent} · {candidate.market.countryCode ?? candidate.market.scope} · {candidate.market.locale}</span>
                          </div>
                          <div className="candidate-meta">
                            <span>{candidate.monthlySearches !== undefined ? `${candidate.monthlySearches.toLocaleString()} searches/mo` : "Volume unknown"}</span>
                            <span>{candidate.difficulty !== undefined ? `KD ${candidate.difficulty}` : "KD unknown"}</span>
                            <span className="phase-state">Needs brief</span>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : <p className="empty-state">No candidates qualified for the current plan.</p>}
                  {candidatePlan.rejected.length > 0 && (
                    <div className="rejected-list">
                      <strong>Rejected opportunities</strong>
                      {candidatePlan.rejected.map((item, index) => <p key={`${item.keyword}-${index}`}>{item.keyword} — {item.reason}</p>)}
                    </div>
                  )}
                  <p className="method-note">These are planning proposals only. No URL is reserved, no content is generated, and no approval, database write or publishing action occurs.</p>
                </section>
              )}
              <p className="method-note">Clustering is a local lexical estimate, not live SERP analysis or verified search-demand data. Results are held in this browser session only and are not saved to a database.</p>
            </div>
          )}
        </section>

        <section className="section-block" id="pipeline">
          <div className="section-heading">
            <div><div className="eyebrow">PIPELINE</div><h2>Agent capabilities</h2></div>
            <span className="muted small">Integration status</span>
          </div>
          <div className="phase-list">
            {phases.map((phase) => {
              const Icon = phase.icon;
              return (
                <article className="phase-row" key={phase.title}>
                  <div className="phase-icon"><Icon size={19} /></div>
                  <div className="phase-copy"><strong>{phase.title}</strong><p>{phase.detail}</p></div>
                  <span className={phase.state === "Foundation added" || phase.state === "Local engine ready" ? "phase-state ready" : "phase-state"}>{phase.state}</span>
                </article>
              );
            })}
          </div>
        </section>

        <footer className="safety-note">
          <ShieldCheck size={18} />
          <div><strong>Safety controls are active</strong><p>This workspace has no production credentials, database connection, scheduler or publishing permission configured.</p></div>
        </footer>
      </section>
    </main>
  );
}
