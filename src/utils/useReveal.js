import { useEffect, useRef, useState } from "react";

// ============================================================
// "Show when it scrolls into view"
// Put the returned ref on an element: when enough of it is on the
// screen, `visible` becomes true (only once). For a section, the CSS
// then plays the animations (fade in, slide up, ...) of the elements
// marked with class "reveal".
// ============================================================
export function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // very old browsers: just show everything
    if (!("IntersectionObserver" in window)) return setVisible(true);
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          watcher.disconnect(); // play once, not every time you scroll past
        }
      },
      { threshold }
    );
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [threshold]);

  return [ref, visible];
}

// "40+" → { target: 40, suffix: "+" }   "1M+" → { target: 1000000, suffix: "+" }
function readNumber(value) {
  const m = String(value).match(/^(\d+(?:\.\d+)?)\s*([KM]?)(.*)$/i);
  if (!m) return null;
  const times = { k: 1e3, m: 1e6 }[m[2].toLowerCase()] || 1;
  return { target: Number(m[1]) * times, short: Boolean(m[2]), suffix: m[3] };
}

// While counting, big numbers are written short: 250K, 700K, 1M
function writeNumber(n, short) {
  if (!short) return String(n);
  if (n >= 999500) return `${+(n / 1e6).toFixed(1)}M`; // (999.6K is written 1M, not "1000K")
  if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
  return String(n);
}

// A number that counts up from 0 when it appears: 0 → 1 → 2 … → 40+
// Returns { text, progress (0 → 1), done }
export function useCountUp(value, start, ms = 2000) {
  const info = readNumber(value);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!start || !info) return;
    // people who asked their computer for less motion see the final number at once
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return setProgress(1);
    const began = performance.now();
    let frame;
    const step = (now) => {
      const t = Math.min(1, (now - began) / ms);
      setProgress(t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [start, value, ms]);

  if (!info) return { text: value, progress: 1, done: true };
  const eased = 1 - Math.pow(1 - progress, 4); // fast at first, slowing down at the end
  const done = progress >= 1;
  const n = Math.round(info.target * eased);
  return { text: done ? value : writeNumber(n, info.short) + (n > 0 ? info.suffix : ""), progress: eased, done };
}
