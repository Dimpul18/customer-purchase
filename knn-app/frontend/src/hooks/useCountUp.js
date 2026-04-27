import { useEffect, useRef, useState } from "react";

export function useCountUp(value, { durationMs = 1500 } = {}) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || started.current) continue;
          started.current = true;

          const start = performance.now();
          const from = 0;
          const to = Number(value) || 0;

          function tick(now) {
            const t = Math.min(1, (now - start) / durationMs);
            setDisplay(from + (to - from) * t);
            if (t < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.15 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, [value, durationMs]);

  return { ref, display };
}

