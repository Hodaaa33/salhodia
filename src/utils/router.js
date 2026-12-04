import { useEffect, useState } from "react";

// ============================================================
// A tiny page switcher (router).
// The page is chosen by the part of the address after "#":
//
//   #/                     → home page
//   #/category/skin-care   → Skin Care page
//   #/brand/avene          → Avène page
//   #/offers               → all products on sale
//   #/product/md-40        → one product's own page
//
// Using "#" means it works on any web host with no extra setup,
// and the browser's Back button works normally.
// ============================================================

export function parseRoute(hash) {
  // "#about" (no slash) = a section of the home page
  if (hash && !hash.startsWith("#/") && hash.length > 1) {
    return { page: "home", id: "", section: hash.slice(1) };
  }
  const parts = (hash || "").replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "category" && parts[1]) return { page: "category", id: decodeURIComponent(parts[1]) };
  if (parts[0] === "brand" && parts[1]) return { page: "brand", id: decodeURIComponent(parts[1]) };
  if (parts[0] === "offers") return { page: "offers", id: "" };
  if (parts[0] === "product" && parts[1]) return { page: "product", id: decodeURIComponent(parts[1]) };
  return { page: "home", id: "" };
}

// Address for a filter like { type: "category", value: "skin-care" }
export function linkFor(filter) {
  if (!filter) return "#/";
  if (filter.type === "category") return `#/category/${filter.value}`;
  if (filter.type === "brand") return `#/brand/${filter.value}`;
  if (filter.type === "offers") return "#/offers";
  return "#/";
}

// Remembers the page you were on just before this one
let previousHash = null;
let currentHash = window.location.hash;
window.addEventListener("hashchange", () => {
  previousHash = currentHash;
  currentHash = window.location.hash;
});

// Same page? ("#/" and "" both mean the home page)
const samePage = (a, b) => (a || "#/").replace(/^#\/?$/, "#/") === (b || "#/").replace(/^#\/?$/, "#/");

/**
 * For "go back up" links, e.g. the "Health & Wellness" link on a product.
 * If you came straight from that page, act like the browser's Back button,
 * so you land exactly where you were (same scroll place and filters).
 *   <a href={href} onClick={(e) => backIfCameFrom(e, href)}>
 */
export function backIfCameFrom(event, href) {
  if (previousHash !== null && samePage(previousHash, href)) {
    event.preventDefault();
    window.history.back();
  }
}

export function navigate(href) {
  window.location.hash = href.replace(/^#/, "");
}

// Gives the current page, and updates when the address changes
export function useRoute() {
  const [hash, setHash] = useState(window.location.hash);

  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return parseRoute(hash);
}
