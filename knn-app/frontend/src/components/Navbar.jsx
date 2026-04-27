import { useEffect, useState } from "react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const links = [
    { href: "#dataset", label: "Dataset" },
    { href: "#config", label: "Config" },
    { href: "#performance", label: "Performance" },
    { href: "#predictor", label: "Predictor" },
    { href: "#explain", label: "Explain" }
  ];

  return (
    <header style={styles.header}>
      <div className="container" style={styles.inner}>
        <a href="#top" style={styles.logo} className="mono">
          <span style={{ color: "var(--teal)" }}>KNN</span>
          <span style={{ color: "var(--muted)" }}>/</span>
          <span style={{ color: "var(--teal)" }}>/</span>
          <span style={{ letterSpacing: 1 }}>PREDICT</span>
        </a>

        <nav className="hide-mobile" style={styles.nav}>
          {links.map((l) => (
            <a key={l.href} href={l.href} style={styles.link}>
              {l.label}
            </a>
          ))}
        </nav>

        <button className="btn nav-burger" style={styles.burger} onClick={() => setOpen((v) => !v)}>
          ☰
        </button>
      </div>

      {open ? (
        <div style={styles.drawer}>
          <div className="card" style={styles.drawerCard}>
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                style={styles.drawerLink}
                onClick={() => setOpen(false)}
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      ) : null}

      <style>{`
        @media (max-width: 768px){
          .hide-mobile{display:none !important}
          .nav-burger{display:inline-flex !important}
        }
        @media (min-width: 769px){
          .btn{font-size:14px}
        }
      `}</style>
    </header>
  );
}

const styles = {
  header: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    backdropFilter: "blur(10px)",
    background: "rgba(13,15,20,0.55)",
    borderBottom: "1px solid rgba(42,51,71,0.7)"
  },
  inner: { height: 64, display: "flex", alignItems: "center", justifyContent: "space-between" },
  logo: { fontWeight: 700, fontSize: 16 },
  nav: { display: "flex", gap: 18 },
  link: {
    position: "relative",
    color: "var(--muted)",
    padding: "10px 8px",
    borderRadius: 10
  },
  burger: {},
  drawer: {
    position: "fixed",
    top: 64,
    right: 0,
    left: 0,
    padding: 16
  },
  drawerCard: { padding: 14, display: "grid", gap: 10 },
  drawerLink: { padding: 12, borderRadius: 12, border: "1px solid var(--border)" }
};

