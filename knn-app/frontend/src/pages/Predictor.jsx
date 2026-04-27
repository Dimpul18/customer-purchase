import { useContext, useMemo, useState } from "react";
import { AppContext } from "../App.jsx";
import { useScrollReveal } from "../hooks/useScrollReveal.js";

function Toggle({ value, onChange, options }) {
  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          className="btn"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          style={{
            padding: "10px 12px",
            borderRadius: 999,
            background: value === o.id ? "rgba(0,212,184,0.18)" : "rgba(255,255,255,0.04)",
            borderColor: value === o.id ? "rgba(0,212,184,0.6)" : "var(--border)"
          }}
        >
          <span className="mono" style={{ fontSize: 12 }}>
            {o.label}
          </span>
        </button>
      ))}
    </div>
  );
}

export default function Predictor() {
  useScrollReveal();
  const { config } = useContext(AppContext);

  const [gender, setGender] = useState("Male");
  const [age, setAge] = useState(35);
  const [salary, setSalary] = useState(70000);
  const [kMini, setKMini] = useState(5);
  const [metric, setMetric] = useState("euclidean");
  const [state, setState] = useState({ status: "idle", result: null, error: null });

  const effective = useMemo(() => ({ k: kMini || config.k, metric: metric || config.metric }), [kMini, config.k, metric, config.metric]);

  async function predict() {
    setState({ status: "loading", result: null, error: null });
    try {
      // 800ms shimmer to match spec
      await new Promise((r) => setTimeout(r, 800));
      const res = await fetch("http://localhost:8000/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gender,
          age,
          salary,
          k: effective.k,
          metric: effective.metric
        })
      });
      if (!res.ok) throw new Error((await res.json()).detail || "Predict failed");
      const data = await res.json();
      setState({ status: "ready", result: data, error: null });
    } catch (e) {
      setState({ status: "error", result: null, error: String(e.message || e) });
    }
  }

  const willBuy = state.result?.prediction === 1;
  const conf = state.result?.confidence;
  const pBuy = state.result?.probabilities?.["1"];

  return (
    <section id="predictor" className="section">
      <div className="container">
        <div className="reveal" style={{ display: "grid", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 32 }}>Predictor</h2>
          <p className="muted" style={{ margin: 0 }}>
            Try a single user and see the model vote.
          </p>
        </div>

        <div className="grid cols-2" style={{ marginTop: 16 }}>
          <div className="card reveal" style={styles.terminal}>
            <div style={styles.terminalTop}>
              <span className="mono" style={{ color: "var(--teal)" }}>
                ▸
              </span>
              <span className="mono" style={{ color: "rgba(232,237,245,0.78)" }}>
                knn_predict
              </span>
              <span className="mono" style={styles.cursor}>
                ▍
              </span>
            </div>

            <div style={{ marginTop: 14, display: "grid", gap: 14 }}>
              <div>
                <div className="muted mono" style={{ fontSize: 12, marginBottom: 8 }}>
                  Gender
                </div>
                <Toggle
                  value={gender}
                  onChange={setGender}
                  options={[
                    { id: "Male", label: "Male" },
                    { id: "Female", label: "Female" }
                  ]}
                />
              </div>

              <div className="grid cols-2">
                <div>
                  <div className="muted mono" style={{ fontSize: 12, marginBottom: 8 }}>
                    Age
                  </div>
                  <input
                    type="number"
                    value={age}
                    min={0}
                    max={120}
                    onChange={(e) => setAge(Number(e.target.value))}
                    style={styles.input}
                  />
                </div>
                <div>
                  <div className="muted mono" style={{ fontSize: 12, marginBottom: 8 }}>
                    Salary
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200000}
                    step={1000}
                    value={salary}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    style={{ width: "100%" }}
                  />
                  <div className="mono" style={{ marginTop: 8, color: "var(--teal)" }}>
                    {salary.toLocaleString()}
                  </div>
                </div>
              </div>

              <div className="grid cols-2">
                <div>
                  <div className="muted mono" style={{ fontSize: 12, marginBottom: 8 }}>
                    K mini-slider
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={20}
                    value={kMini}
                    onChange={(e) => setKMini(Number(e.target.value))}
                    style={{ width: "100%" }}
                  />
                  <div className="mono" style={{ marginTop: 8 }}>
                    K = <span style={{ color: "var(--teal)" }}>{kMini}</span>
                  </div>
                </div>
                <div>
                  <div className="muted mono" style={{ fontSize: 12, marginBottom: 8 }}>
                    Distance
                  </div>
                  <Toggle
                    value={metric}
                    onChange={setMetric}
                    options={[
                      { id: "euclidean", label: "Euclidean" },
                      { id: "manhattan", label: "Manhattan" },
                      { id: "minkowski", label: "Minkowski" }
                    ]}
                  />
                </div>
              </div>

              <button className="btn glow" onClick={predict} disabled={state.status === "loading"} type="button">
                {state.status === "loading" ? "Predicting..." : "Predict"}
              </button>

              {state.status === "error" ? (
                <div className="card" style={{ padding: 12, borderColor: "rgba(0,212,184,0.35)" }}>
                  <div style={{ color: "var(--teal)", fontWeight: 700 }}>Could not reach model server</div>
                  <div className="muted" style={{ marginTop: 8 }}>
                    {state.error}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="card reveal" style={styles.resultWrap}>
            {state.status === "loading" ? (
              <div className="skeleton" style={{ height: "100%" }} />
            ) : state.status === "ready" ? (
              <div style={{ perspective: 900, height: "100%" }}>
                <div style={{ ...styles.flipCard, transform: "rotateY(180deg)" }}>
                  <div style={{ ...styles.face, ...styles.front }}>
                    <div className="muted">
                      Click <span className="mono">Predict</span> to reveal a card-flip result.
                    </div>
                  </div>

                  <div style={{ ...styles.face, ...styles.back }}>
                    <div style={styles.flipInner}>
                      <div
                        style={{
                          fontSize: 28,
                          fontWeight: 900,
                          color: willBuy ? "var(--teal)" : "var(--danger)"
                        }}
                      >
                        {willBuy ? "WILL PURCHASE" : "WILL NOT PURCHASE"}
                      </div>
                      <div className="muted" style={{ marginTop: 8 }}>
                        k used:{" "}
                        <span className="mono" style={{ color: "var(--text)" }}>
                          {state.result.k_used}
                        </span>
                      </div>
                      <div style={{ marginTop: 14 }}>
                        <div className="muted mono" style={{ fontSize: 12, marginBottom: 8 }}>
                          Confidence
                        </div>
                        <div style={styles.barTrack}>
                          <div
                            style={{
                              ...styles.barFill,
                              width: `${conf == null ? 0 : Math.round(conf * 100)}%`,
                              background: willBuy ? "rgba(0,212,184,0.65)" : "rgba(255,94,87,0.65)"
                            }}
                          />
                        </div>
                      <div className="mono" style={{ marginTop: 8, color: "var(--muted)" }}>
                        {conf == null ? "—" : `${(conf * 100).toFixed(1)}%`}{" "}
                        {pBuy == null ? "" : `(P(buy) ${(pBuy * 100).toFixed(1)}%)`}
                      </div>
                      </div>

                      <div style={{ marginTop: 18, maxWidth: 460 }}>
                        <Typewriter text="Model votes across the nearest neighbors—similar profiles pull the decision toward purchase or non‑purchase." />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: 18 }}>
                <div className="muted">
                  Click <span className="mono">Predict</span> to reveal a card-flip result.
                </div>
              </div>
            )}
          </div>
        </div>

        <style>{`
          @keyframes blink{0%,45%{opacity:0.2} 50%,100%{opacity:1}}
        `}</style>
      </div>
    </section>
  );
}

function Typewriter({ text }) {
  return (
    <div
      className="mono"
      style={{
        overflow: "hidden",
        whiteSpace: "nowrap",
        width: "fit-content",
        borderRight: "2px solid rgba(0,212,184,0.6)",
        animation: "typewriter 2.2s steps(40, end) 1"
      }}
    >
      {text}
    </div>
  );
}

const styles = {
  terminal: { padding: 16, borderTop: "2px solid rgba(0,212,184,0.55)" },
  terminalTop: { display: "flex", gap: 10, alignItems: "center" },
  cursor: { color: "rgba(0,212,184,0.7)", animation: "blink 1.1s infinite" },
  input: {
    width: "100%",
    padding: "10px 12px",
    borderRadius: 12,
    border: "1px solid var(--border)",
    background: "rgba(13,15,20,0.35)",
    color: "var(--text)",
    outline: "none",
    fontFamily: "var(--mono)"
  },
  resultWrap: { minHeight: 420, overflow: "hidden" },
  flipCard: {
    height: "100%",
    borderRadius: 18,
    transformStyle: "preserve-3d",
    transition: "transform 700ms cubic-bezier(.2,.8,.2,1)"
  },
  face: {
    position: "absolute",
    inset: 0,
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden"
  },
  front: { transform: "rotateY(0deg)", padding: 18 },
  back: { transform: "rotateY(180deg)" },
  flipInner: { padding: 18 },
  barTrack: {
    height: 10,
    borderRadius: 999,
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(42,51,71,0.9)",
    overflow: "hidden"
  },
  barFill: { height: "100%", borderRadius: 999 }
};

