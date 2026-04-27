import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";

export default function RocCurve({ roc }) {
  const fpr = roc?.fpr || [];
  const tpr = roc?.tpr || [];
  const auc = roc?.auc;
  const data = fpr.map((x, i) => ({ fpr: x, tpr: tpr[i] ?? 0 }));

  return (
    <div className="card reveal" style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontWeight: 900 }}>ROC Curve</div>
        <div className="mono" style={{ color: "var(--muted)", fontSize: 12 }}>
          AUC: <span style={{ color: "var(--teal)" }}>{auc == null ? "—" : auc.toFixed(3)}</span>
        </div>
      </div>
      <div style={{ height: 260, marginTop: 10 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <XAxis dataKey="fpr" tick={{ fill: "rgba(232,237,245,0.7)", fontSize: 12 }} />
            <YAxis tick={{ fill: "rgba(232,237,245,0.7)", fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                background: "rgba(20,24,32,0.95)",
                border: "1px solid var(--border)",
                borderRadius: 12
              }}
            />
            <ReferenceLine x={0} y={0} segment={[{ x: 0, y: 0 }, { x: 1, y: 1 }]} stroke="rgba(232,237,245,0.25)" strokeDasharray="6 6" />
            <Line type="monotone" dataKey="tpr" stroke="var(--teal)" strokeWidth={2.5} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

