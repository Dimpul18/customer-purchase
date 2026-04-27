import { useEffect, useState } from "react";
import { useScrollReveal } from "../hooks/useScrollReveal.js";

function PurchasedBadge({ value }) {
  const good = Number(value) === 1;
  return (
    <span
      style={{
        padding: "4px 8px",
        borderRadius: 999,
        border: "1px solid var(--border)",
        background: good ? "rgba(0,212,184,0.14)" : "rgba(255,94,87,0.14)",
        color: good ? "var(--teal)" : "var(--danger)",
        fontFamily: "var(--mono)",
        fontSize: 12
      }}
    >
      {good ? "Purchased" : "Not Purchased"}
    </span>
  );
}

export default function Dataset() {
  useScrollReveal();
  const [state, setState] = useState({ status: "loading", data: null, stats: null, error: null });

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setState({ status: "loading", data: null, stats: null, error: null });
      try {
        const [dRes, sRes] = await Promise.all([
          fetch("http://localhost:8000/api/dataset"),
          fetch("http://localhost:8000/api/dataset/stats")
        ]);
        if (!dRes.ok) throw new Error((await dRes.json()).detail || "Failed to load dataset");
        if (!sRes.ok) throw new Error((await sRes.json()).detail || "Failed to load stats");
        const data = await dRes.json();
        const stats = await sRes.json();
        if (!cancelled) setState({ status: "ready", data, stats, error: null });
      } catch (e) {
        if (!cancelled) setState({ status: "error", data: null, stats: null, error: String(e.message || e) });
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="dataset" className="section">
      <div className="container">
        <div className="reveal" style={styles.heading}>
          <h2 style={styles.h2}>Dataset</h2>
          <p className="muted" style={{ margin: 0 }}>
            Preview (first 10 rows) + quick stats from the model server. Training uses the full dataset.
          </p>
        </div>

        {state.status === "loading" ? (
          <div className="grid cols-2" style={{ marginTop: 16 }}>
            <div className="skeleton" style={{ height: 340 }} />
            <div className="skeleton" style={{ height: 340 }} />
          </div>
        ) : null}

        {state.status === "error" ? (
          <div className="card" style={styles.errorCard}>
            <div style={{ color: "var(--teal)", fontWeight: 700 }}>Could not reach model server</div>
            <div className="muted" style={{ marginTop: 8 }}>
              {state.error}
            </div>
            <div className="muted" style={{ marginTop: 10 }}>
              Make sure `backend/data/Social_Network_Ads.csv` contains the Kaggle dataset.
            </div>
          </div>
        ) : null}

        {state.status === "ready" ? (
          <>
            <div className="grid cols-4" style={{ marginTop: 18 }}>
              {[
                { title: "Gender", desc: "Categorical" },
                { title: "Age", desc: "Numerical" },
                { title: "Salary", desc: "Numerical" },
                { title: "Purchased", desc: "Target" }
              ].map((c, idx) => (
                <div
                  key={c.title}
                  className="card reveal"
                  style={{ ...styles.featureCard, animationDelay: `${idx * 80}ms` }}
                >
                  <div style={{ fontWeight: 800 }}>{c.title}</div>
                  <div className="muted" style={{ marginTop: 6 }}>
                    {c.desc}
                  </div>
                </div>
              ))}
            </div>

            <div className="card reveal" style={styles.statsBar}>
              <span className="pill">{state.data.shape.rows} Samples</span>
              <span className="pill">3 Features</span>
              <span className="pill">2 Classes</span>
              <span className="pill">80/20 Split</span>
            </div>

            <div className="card reveal" style={styles.tableCard}>
              <div style={styles.tableWrap}>
                <table style={styles.table}>
                  <thead>
                    <tr>
                      {Object.keys(state.data.preview[0] || {}).map((k) => (
                        <th key={k} style={styles.th}>
                          {k}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {state.data.preview.map((row, i) => (
                      <tr key={i} style={styles.tr}>
                        {Object.entries(row).map(([k, v]) => (
                          <td key={k} style={styles.td}>
                            {k === "Purchased" ? <PurchasedBadge value={v} /> : String(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

const styles = {
  heading: { display: "grid", gap: 8 },
  h2: { margin: 0, fontSize: 32, letterSpacing: 0.2 },
  errorCard: {
    marginTop: 16,
    padding: 16,
    borderColor: "rgba(0,212,184,0.35)"
  },
  featureCard: { padding: 16 },
  statsBar: {
    marginTop: 16,
    padding: 14,
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    alignItems: "center"
  },
  tableCard: { marginTop: 16, padding: 0, overflow: "hidden" },
  tableWrap: { overflowX: "auto" },
  table: { width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 720 },
  th: {
    position: "sticky",
    top: 0,
    background: "rgba(20,24,32,0.96)",
    textAlign: "left",
    padding: "12px 12px",
    borderBottom: "1px solid var(--border)",
    fontFamily: "var(--mono)",
    fontSize: 12,
    color: "var(--muted)"
  },
  tr: {},
  td: {
    padding: "12px 12px",
    borderBottom: "1px solid rgba(42,51,71,0.55)",
    fontSize: 14
  }
};

