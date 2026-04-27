import { useEffect } from "react";
import ParticleCanvas from "../components/ParticleCanvas.jsx";
import { useScrollReveal } from "../hooks/useScrollReveal.js";

export default function Hero() {
  useScrollReveal();

  useEffect(() => {
    // Trigger initial reveal on load
    requestAnimationFrame(() => {
      document.querySelectorAll(".hero-word").forEach((el) => el.classList.add("is-visible"));
    });
  }, []);

  return (
    <section id="top" style={styles.hero}>
      <div style={styles.canvasWrap} aria-hidden="true">
        <ParticleCanvas />
      </div>

      <div style={styles.grain} aria-hidden="true" />

      <div className="container" style={styles.inner}>
        <h1 style={styles.h1}>
          {["Who", "Will", "Buy", "Next?"].map((w, i) => (
            <span
              key={w}
              className="reveal hero-word"
              style={{ ...styles.word, animationDelay: `${i * 120}ms` }}
            >
              {w}{" "}
            </span>
          ))}
        </h1>
        <p className="muted" style={styles.sub}>
          A sleek KNN classifier demo on the Social Network Ads dataset — tune \(K\), retrain, and
          predict in real time.
        </p>

        <div style={styles.pills}>
          {["KNN", "scikit-learn", "Python", "FastAPI"].map((t) => (
            <span key={t} className="pill">
              {t}
            </span>
          ))}
        </div>

        <div style={{ marginTop: 22 }}>
          <a className="btn glow" href="#dataset" style={{ display: "inline-flex" }}>
            Explore the Model ↓
          </a>
        </div>
      </div>
    </section>
  );
}

const styles = {
  hero: {
    minHeight: "100vh",
    display: "grid",
    alignItems: "center",
    position: "relative",
    paddingTop: 64
  },
  inner: { position: "relative", zIndex: 2, padding: "90px 0" },
  canvasWrap: {
    position: "absolute",
    inset: 0,
    opacity: 0.85,
    zIndex: 0
  },
  grain: {
    position: "absolute",
    inset: 0,
    zIndex: 1,
    pointerEvents: "none",
    opacity: 0.12,
    backgroundImage:
      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='.45'/%3E%3C/svg%3E\")"
  },
  h1: {
    fontFamily: "var(--display)",
    fontWeight: 900,
    fontSize: "clamp(3rem, 6vw, 5rem)",
    lineHeight: 1.05,
    margin: 0
  },
  word: { display: "inline-block" },
  sub: { maxWidth: 680, fontSize: 16, marginTop: 16 },
  pills: { marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap" }
};

