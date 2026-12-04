import { useEffect, useRef, useState } from "react";

// ============================================================
// "Show when it scrolls into view"
// Put the returned ref on a section: when at least a little of it is
// on the screen, `visible` becomes true (only once) and the section
// gets the class "is-visible". The CSS then plays the animations
// (fade in, slide up, ...) of the elements marked with class "reveal".
// ============================================================
export function useReveal() {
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
      { threshold: 0.15 }
    );
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  return [ref, visible];
}

// A number that counts up from 0 when it appears: "40+" → 0, 1, 2 … 40+
export function useCountUp(value, start, ms = 1400) {
  const match = String(value).match(/^(\d+)(.*)$/);
  const target = match ? Number(match[1]) : 0;
  const suffix = match ? match[2] : "";
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (!start || !match) return;
    // people who asked their computer for less motion see the final number at once
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return setShown(target);
    const began = performance.now();
    let frame;
    const step = (now) => {
      const t = Math.min(1, (now - began) / ms);
      setShown(Math.round(target * (1 - Math.pow(1 - t, 3)))); // fast first, slow at the end
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [start, target, ms]);

  if (!match) return value;
  return `${start ? shown : 0}${suffix}`;
}
