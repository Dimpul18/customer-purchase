import { useContext } from "react";
import { AppContext } from "../App.jsx";
import { useScrollReveal } from "../hooks/useScrollReveal.js";
import StatCard from "../components/StatCard.jsx";
import ConfusionMatrix from "../components/ConfusionMatrix.jsx";
import ClassificationTable from "../components/ClassificationTable.jsx";
import RocCurve from "../components/RocCurve.jsx";

export default function Performance() {
  useScrollReveal();
  const { metrics } = useContext(AppContext);

  const loading = metrics.status === "loading" || metrics.status === "idle";
  const error = metrics.status === "error";
  const data = metrics.data;

  return (
    <section id="performance" className="section">
      <div className="container">
        <div className="reveal" style={{ display: "grid", gap: 8 }}>
          <h2 style={{ margin: 0, fontSize: 32 }}>Performance</h2>
          <p className="muted" style={{ margin: 0 }}>
            Accuracy, classification report, confusion matrix, and ROC.
          </p>
        </div>

        {loading ? (
          <div className="grid cols-4" style={{ marginTop: 16 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton" style={{ height: 110 }} />
            ))}
          </div>
        ) : null}

        {error ? (
          <div className="card" style={{ marginTop: 16, padding: 16, borderColor: "rgba(0,212,184,0.35)" }}>
            <div style={{ color: "var(--teal)", fontWeight: 700 }}>Could not reach model server</div>
            <div className="muted" style={{ marginTop: 8 }}>
              {metrics.error}
            </div>
          </div>
        ) : null}

        {data ? (
          <>
            <div className="grid cols-4" style={{ marginTop: 16 }}>
              <StatCard label="Accuracy" value={data.accuracy * 100} format={(x) => `${x.toFixed(2)}%`} />
              <StatCard label="F1 Score" value={data.f1} format={(x) => x.toFixed(3)} />
              <StatCard label="Recall" value={data.recall} format={(x) => x.toFixed(3)} />
              <StatCard label="Precision" value={data.precision} format={(x) => x.toFixed(3)} />
            </div>

            <div className="grid cols-2" style={{ marginTop: 16 }}>
              <ConfusionMatrix matrix={data.confusion_matrix} />
              <ClassificationTable report={data.classification_report} />
            </div>

            <div style={{ marginTop: 16 }}>
              <RocCurve roc={data.roc} />
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}

