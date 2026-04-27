import { useContext, useMemo, useState } from "react";
import { AppContext } from "../App.jsx";
import { useScrollReveal } from "../hooks/useScrollReveal.js";

function kLabel(k) {
  if (k === 1) return "Memorizing noise";
  if (k >= 5 && k <= 7) return "✓ Balanced";
  if (k >= 13) return "Oversmoothed";
  return "Tuning neighborhood";
}

function MetricPill({ id, active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className="btn"
      style={{
        padding: "10px 12px",
        borderRadius: 999,
        background: active ? "rgba(0,212,184,0.18)" : "rgba(255,255,255,0.04)",
        borderColor: active ? "rgba(0,212,184,0.6)" : "var(--border)"
      }}
      aria-pressed={active}
      type="button"
    >
      <span className="mono" style={{ fontSize: 12 }}>
        {label}
      </span>
    </button>
  );
}

export default function ModelConfig() {
  useScrollReveal();
  const ctx = useContext(AppContext);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const { config, setConfig } = ctx;
  const label = useMemo(() => kLabel(config.k), [config.k]);

  async function retrain() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("http://localhost:8000/api/retrain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ k: config.k, metric: config.metric })
      });
      if (!res.ok) throw new Error((await res.json()).detail || "Retrain failed");
      await res.json();
      ctx.triggerRetrainRefresh();
    } catch (e) {
      setErr(String(e.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="config" className="section">
      <div className="container">
        <div className="reveal" style={{ display: "grid", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 32 }}>Model Config</h2>
          <p className="muted" style={{ margin: 0 }}>
            Adjust neighbors and distance metric, then retrain.
          </p>
        </div>

        <div className="grid cols-2" style={{ marginTop: 16 }}>
          <div className="card reveal" style={styles.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <div style={{ fontWeight: 800 }}>K (neighbors)</div>
              <div className="mono" style={{ color: "var(--teal)" }}>
                {config.k}
              </div>
            </div>
            <div className="muted" style={{ marginTop: 8 }}>
              {label}
            </div>
            <input
              aria-label="K slider"
              type="range"
              min={1}
              max={20}
              value={config.k}
              onChange={(e) => setConfig((c) => ({ ...c, k: Number(e.target.value) }))}
              style={styles.slider}
            />

            <div style={{ marginTop: 12, fontWeight: 800 }}>Distance</div>
            <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <MetricPill
                id="euclidean"
                label="Euclidean"
                active={config.metric === "euclidean"}
                onClick={() => setConfig((c) => ({ ...c, metric: "euclidean" }))}
              />
              <MetricPill
                id="manhattan"
                label="Manhattan"
                active={config.metric === "manhattan"}
                onClick={() => setConfig((c) => ({ ...c, metric: "manhattan" }))}
              />
              <MetricPill
                id="minkowski"
                label="Minkowski"
                active={config.metric === "minkowski"}
                onClick={() => setConfig((c) => ({ ...c, metric: "minkowski" }))}
              />
            </div>

            <div style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center" }}>
              <button className="btn glow" onClick={retrain} disabled={busy} type="button">
                {busy ? "Retraining..." : "Retrain"}
              </button>
              {err ? <span className="muted">{err}</span> : null}
            </div>
          </div>

          <div className="card reveal" style={styles.card}>
            <div style={{ fontWeight: 900, marginBottom: 10 }}>Preprocessing</div>
            <div style={styles.timeline}>
              {[
                { t: "Label Encode", c: "Gender: M→1, F→0" },
                { t: "StandardScaler", c: "scale Age & Salary" },
                { t: "Train/Test Split", c: "80/20 · stratify=y · rs=42" },
                { t: "KNN Fit", c: "KNeighborsClassifier(...)" }
              ].map((s, i) => (
                <div key={s.t} style={styles.step}>
                  <div style={styles.dot} />
                  <div style={{ paddingBottom: i === 3 ? 0 : 14 }}>
                    <div style={{ fontWeight: 800 }}>
                      {s.t} <span style={{ color: "var(--teal)" }}>✓</span>
                    </div>
                    <div className="mono" style={styles.code}>
                      {s.c}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <style>{`
          input[type="range"]{
            -webkit-appearance:none; appearance:none;
            width:100%; height:6px; border-radius:999px;
            background:rgba(0,212,184,0.18);
            outline:none; border:1px solid rgba(42,51,71,0.9);
            margin-top:14px;
          }
          input[type="range"]::-webkit-slider-thumb{
            -webkit-appearance:none; appearance:none;
            width:18px; height:18px; border-radius:50%;
            background:var(--teal);
            box-shadow:0 0 20px rgba(0,212,184,0.2);
            border:2px solid rgba(13,15,20,0.9);
            cursor:pointer;
          }
        `}</style>
      </div>
    </section>
  );
}

const styles = {
  card: { padding: 16 },
  slider: { width: "100%" },
  timeline: { marginTop: 10, borderLeft: "1px dashed rgba(42,51,71,0.9)", paddingLeft: 14 },
  step: { display: "grid", gridTemplateColumns: "14px 1fr", gap: 10 },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    background: "var(--teal)",
    boxShadow: "0 0 20px rgba(0,212,184,0.2)",
    marginTop: 4
  },
  code: {
    marginTop: 6,
    fontSize: 12,
    color: "rgba(232,237,245,0.78)",
    background: "rgba(13,15,20,0.35)",
    border: "1px solid rgba(42,51,71,0.8)",
    padding: "8px 10px",
    borderRadius: 12
  }
};

