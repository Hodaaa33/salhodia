import { useEffect } from "react";

// Rule 4 — user control: every window closes with the Esc key.
//   useEscape(isOpen, () => close())
export function useEscape(active, onEscape) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
}
