import { useEffect, useState } from "react";

// ============================================================
// Remembering "where you were" on each page.
//
// The browser keeps one small notebook (history.state) for every page
// you visit. We write your choices (filters, sort, medicine group...)
// and how far you scrolled into that notebook. When you press Back,
// the browser gives us that page's notebook again, so we can put
// everything back exactly as it was. A page you open fresh (from a
// link or the menu) has an empty notebook, so it starts clean.
// ============================================================

// Adds or changes one value in the current page's notebook
export function saveToHistory(key, value) {
  window.history.replaceState({ ...(window.history.state || {}), [key]: value }, "");
}

/**
 * Like useState, but remembered for this page in the browser history.
 *   const [sort, setSort] = useHistoryState("sort", "featured");
 */
export function useHistoryState(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = window.history.state;
    if (saved && key in saved) return saved[key];
    return typeof initial === "function" ? initial() : initial;
  });

  useEffect(() => {
    saveToHistory(key, value);
  }, [key, value]);

  return [value, setValue];
}
