function tone(v) {
  if (v >= 0.9) return "var(--teal)";
  if (v >= 0.75) return "var(--amber)";
  return "var(--danger)";
}

export default function ClassificationTable({ report }) {
  if (!report) return null;
  const rows = ["0", "1", "weighted avg"].filter((k) => report[k]);
  return (
    <div className="card reveal" style={{ padding: 16 }}>
      <div style={{ fontWeight: 900, marginBottom: 10 }}>Classification Report</div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 520 }}>
          <thead>
            <tr>
              <th style={th}>class</th>
              <th style={th}>precision</th>
              <th style={th}>recall</th>
              <th style={th}>f1</th>
              <th style={th}>support</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((k) => {
              const r = report[k];
              return (
                <tr key={k}>
                  <td style={tdMono}>{k}</td>
                  <td style={{ ...tdMono, color: tone(r.precision) }}>{num(r.precision)}</td>
                  <td style={{ ...tdMono, color: tone(r.recall) }}>{num(r.recall)}</td>
                  <td style={{ ...tdMono, color: tone(r["f1-score"]) }}>{num(r["f1-score"])}</td>
                  <td style={tdMono}>{Math.round(r.support || 0)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function num(x) {
  if (x == null || Number.isNaN(Number(x))) return "—";
  return Number(x).toFixed(3);
}

const th = {
  textAlign: "left",
  padding: "10px 10px",
  borderBottom: "1px solid var(--border)",
  fontFamily: "var(--mono)",
  fontSize: 12,
  color: "var(--muted)"
};
const tdMono = {
  padding: "10px 10px",
  borderBottom: "1px solid rgba(42,51,71,0.55)",
  fontFamily: "var(--mono)",
  fontSize: 13
};

