import { createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  Bot,
  FileSearch,
  Gauge,
  LockKeyhole,
  Search,
  ShieldCheck,
  Workflow,
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: DashboardPage,
});

const phases = [
  {
    title: "Research & clustering",
    detail: "Keyword sources and intent clustering are not connected yet.",
    icon: Search,
    state: "Planned",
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

function DashboardPage() {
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
          <div className="status-pill"><span className="status-dot" /> Foundation mode</div>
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
          <div className="metric-card"><span>Research candidates</span><strong>—</strong><small>Provider not connected</small></div>
          <div className="metric-card"><span>Drafts awaiting review</span><strong>0</strong><small>No content generated</small></div>
          <div className="metric-card"><span>Published by agent</span><strong>0</strong><small>Publishing disabled</small></div>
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
                  <span className={phase.state === "Foundation added" ? "phase-state ready" : "phase-state"}>{phase.state}</span>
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
