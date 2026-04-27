export default function ConfusionMatrix({ matrix }) {
  const cm = Array.isArray(matrix) ? matrix : [[0, 0], [0, 0]];
  const tn = cm?.[0]?.[0] ?? 0;
  const fp = cm?.[0]?.[1] ?? 0;
  const fn = cm?.[1]?.[0] ?? 0;
  const tp = cm?.[1]?.[1] ?? 0;

  return (
    <div className="card reveal" style={{ padding: 16 }}>
      <div style={{ fontWeight: 900, marginBottom: 10 }}>Confusion Matrix</div>
      <div style={styles.grid}>
        <Cell title="TN" value={tn} hint="Correct: predicted 0 and actual 0" tone="teal" />
        <Cell title="FP" value={fp} hint="False alarm: predicted 1 but actual 0" tone="amber" />
        <Cell title="FN" value={fn} hint="Miss: predicted 0 but actual 1" tone="danger" />
        <Cell title="TP" value={tp} hint="Correct: predicted 1 and actual 1" tone="teal" />
      </div>
    </div>
  );
}

function Cell({ title, value, hint, tone }) {
  const color =
    tone === "teal" ? "var(--teal)" : tone === "amber" ? "var(--amber)" : "var(--danger)";
  const bg =
    tone === "teal"
      ? "rgba(0,212,184,0.14)"
      : tone === "amber"
        ? "rgba(245,166,35,0.14)"
        : "rgba(255,94,87,0.14)";

  return (
    <div
      title={hint}
      style={{
        borderRadius: 16,
        border: "1px solid var(--border)",
        background: bg,
        padding: 14,
        display: "grid",
        gap: 6,
        cursor: "help"
      }}
    >
      <div className="mono" style={{ fontSize: 12, color }}>
        {title}
      </div>
      <div style={{ fontSize: 26, fontWeight: 900 }}>{value}</div>
      <div className="muted" style={{ fontSize: 12 }}>
        {hint}
      </div>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12
  }
};

