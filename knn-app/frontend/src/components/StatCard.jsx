import { useCountUp } from "../hooks/useCountUp.js";

export default function StatCard({ label, value, format = (x) => x }) {
  const { ref, display } = useCountUp(value);
  return (
    <div className="card reveal" style={{ padding: 16 }}>
      <div className="muted" style={{ fontFamily: "var(--mono)", fontSize: 12 }}>
        {label}
      </div>
      <div
        ref={ref}
        style={{ fontSize: 34, marginTop: 8, fontWeight: 900, letterSpacing: -0.4 }}
      >
        {format(display)}
      </div>
    </div>
  );
}

