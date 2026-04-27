import React, { useEffect, useMemo, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import ScrollTop from "./components/ScrollTop.jsx";
import Hero from "./pages/Hero.jsx";
import Dataset from "./pages/Dataset.jsx";
import ModelConfig from "./pages/ModelConfig.jsx";
import Performance from "./pages/Performance.jsx";
import Predictor from "./pages/Predictor.jsx";
import AlgoExplain from "./pages/AlgoExplain.jsx";

export const AppContext = React.createContext(null);

export default function App() {
  const [config, setConfig] = useState({ k: 5, metric: "euclidean" });
  const [retrainNonce, setRetrainNonce] = useState(0);
  const [metrics, setMetrics] = useState({ status: "idle", data: null, error: null });

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setMetrics((m) => ({ ...m, status: "loading", error: null }));
      try {
        const res = await fetch("http://localhost:8000/api/metrics");
        if (!res.ok) throw new Error((await res.json()).detail || "Failed to load metrics");
        const data = await res.json();
        if (!cancelled) setMetrics({ status: "ready", data, error: null });
      } catch (e) {
        if (!cancelled) setMetrics({ status: "error", data: null, error: String(e.message || e) });
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, [retrainNonce]);

  const ctx = useMemo(
    () => ({
      config,
      setConfig,
      retrainNonce,
      triggerRetrainRefresh: () => setRetrainNonce((n) => n + 1),
      metrics
    }),
    [config, retrainNonce, metrics]
  );

  return (
    <AppContext.Provider value={ctx}>
      <Navbar />
      <ScrollTop />
      <main>
        <Hero />
        <Dataset />
        <ModelConfig />
        <Performance />
        <Predictor />
        <AlgoExplain />
      </main>
    </AppContext.Provider>
  );
}

