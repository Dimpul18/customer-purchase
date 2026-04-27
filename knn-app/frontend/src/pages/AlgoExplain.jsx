import { useScrollReveal } from "../hooks/useScrollReveal.js";
import { useState } from "react";

function Step({ n, title, children }) {
  return (
    <div className="card reveal" style={{ padding: 16, position: "relative", overflow: "hidden" }}>
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          right: 12,
          top: -6,
          fontSize: 86,
          fontWeight: 900,
          color: "rgba(107,122,153,0.16)",
          fontFamily: "var(--display)"
        }}
      >
        {n}
      </div>
      <div style={{ fontWeight: 900, fontSize: 18 }}>{title}</div>
      <div className="muted" style={{ marginTop: 8, lineHeight: 1.6 }}>
        {children}
      </div>
    </div>
  );
}

export default function AlgoExplain() {
  useScrollReveal();
  const [open, setOpen] = useState(false);

  return (
    <section id="explain" className="section">
      <div className="container">
        <div className="reveal" style={{ display: "grid", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 32 }}>How KNN Works</h2>
          <p className="muted" style={{ margin: 0 }}>
            A simple mental model: plot → measure → vote.
          </p>
        </div>

        <div className="grid cols-3" style={{ marginTop: 16 }}>
          <Step n="①" title="PLOT">
            Represent each user as a point in feature space (Gender, Age, Salary). Similar users end
            up close together.
          </Step>
          <Step n="②" title="MEASURE">
            Compute distance from the query point to all training points using your chosen metric
            (Euclidean/Manhattan/Minkowski).
          </Step>
          <Step n="③" title="VOTE">
            Select the \(K\) nearest neighbors and let them vote. Larger \(K\) smooths noise but can
            blur boundaries.
          </Step>
        </div>

        <div className="card reveal" style={{ padding: 16, marginTop: 16 }}>
          <div style={{ fontWeight: 900, marginBottom: 10 }}>Animated sketch</div>
          <SvgSketch />
        </div>

        <div className="card reveal" style={{ padding: 16, marginTop: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 900 }}>Code (pipeline)</div>
            <button className="btn" onClick={() => setOpen((v) => !v)} type="button">
              {open ? "Hide" : "Show"}
            </button>
          </div>
          {open ? (
            <pre
              style={{
                marginTop: 12,
                marginBottom: 0,
                padding: 14,
                borderRadius: 14,
                border: "1px solid var(--border)",
                background: "rgba(13,15,20,0.35)",
                overflowX: "auto",
                fontFamily: "var(--mono)",
                fontSize: 12,
                lineHeight: 1.6
              }}
            >
              <code>
                <span style={{ color: "var(--teal)" }}>#</span>{" "}
                <span style={{ color: "var(--muted)" }}>Drop UserID · Encode Gender · Scale · Split · Fit</span>
                {"\n"}
                <span style={{ color: "var(--teal)" }}>X</span> = [Gender, Age, EstimatedSalary]{"\n"}
                <span style={{ color: "var(--teal)" }}>y</span> = Purchased{"\n"}
                StandardScaler(){"\n"}
                KNeighborsClassifier(n_neighbors=<span style={{ color: "var(--amber)" }}>k</span>, metric="minkowski", p=2)
              </code>
            </pre>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function SvgSketch() {
  // Lightweight "animated" scatter using CSS keyframes.
  return (
    <svg viewBox="0 0 680 220" width="100%" height="220" style={{ display: "block" }}>
      <defs>
        <style>{`
          .pt{opacity:0; animation: pop .6s ease forwards}
          .q{animation: pulse 1.6s ease-in-out infinite}
          .kline{stroke-dasharray:6 6; stroke-dashoffset:80; animation: dash 1.2s ease forwards}
          @keyframes pop{from{opacity:0; transform:scale(.6)} to{opacity:1; transform:scale(1)}}
          @keyframes dash{to{stroke-dashoffset:0}}
          @keyframes pulse{0%,100%{opacity:.55} 50%{opacity:1}}
        `}</style>
      </defs>

      <rect x="0" y="0" width="680" height="220" rx="18" fill="rgba(13,15,20,0.22)" stroke="rgba(42,51,71,0.9)" />

      {[
        [110, 140],
        [160, 92],
        [210, 128],
        [260, 78],
        [310, 120],
        [400, 86],
        [460, 140],
        [520, 98]
      ].map(([x, y], i) => (
        <circle key={i} className="pt" cx={x} cy={y} r="6" fill="rgba(0,212,184,0.55)" style={{ animationDelay: `${i * 90}ms` }} />
      ))}

      <circle cx="360" cy="140" r="7" fill="rgba(245,166,35,0.95)" className="q" />

      {[
        [310, 120],
        [400, 86],
        [460, 140]
      ].map(([x, y], i) => (
        <line key={i} className="kline" x1="360" y1="140" x2={x} y2={y} stroke="rgba(0,212,184,0.55)" strokeWidth="2" style={{ animationDelay: `${600 + i * 140}ms` }} />
      ))}

      <text x="18" y="28" fill="rgba(232,237,245,0.7)" fontFamily="var(--mono)" fontSize="12">
        query point (amber) · neighbors (teal) · vote → Purchased / Not Purchased
      </text>
    </svg>
  );
}

