// ============================================================
// API — the ONLY file that knows where the data lives.
//
// Today: data comes from the files in /src/data, and orders are
// saved in the browser (localStorage).
//
// Later, when you add a database: change ONLY the inside of these
// functions to call your server, e.g.
//     const res = await fetch("/api/products");
//     return res.json();
// Every page of the website keeps working without other changes.
// ============================================================

import { site } from "../data/site.js";
import { categories, shopCategories } from "../data/categories.js";
import { subcategories } from "../data/subcategories.js";
import { brands } from "../data/brands.js";
import { products } from "../data/products.js";
import { heroSlides, testimonials } from "../data/content.js";

const ORDERS_KEY = "salhodia_orders";

export async function getSiteInfo() {
  return site;
}

export async function getCategories() {
  return categories;
}

export async function getSubcategories(categoryId) {
  return subcategories.filter((s) => !categoryId || s.categoryId === categoryId);
}

export async function getBrands() {
  return brands;
}

export async function getHeroSlides() {
  return heroSlides;
}

export async function getTestimonials() {
  return testimonials;
}

/**
 * Get products, optionally filtered.
 * filter = { type: "category" | "brand" | "offers" | "search" | "best-sellers", value }
 */
export async function getProducts(filter = {}) {
  const { type, value } = filter;

  if (type === "category") return products.filter((p) => p.categoryId === value);
  if (type === "brand") return products.filter((p) => p.brandId === value);
  if (type === "offers") return products.filter((p) => p.oldPriceUsd);
  if (type === "best-sellers") {
    return products
      .filter((p) => p.categoryId === value && p.bestSellerRank)
      .sort((x, y) => x.bestSellerRank - y.bestSellerRank);
  }
  if (type === "search") return searchProducts(value);
  return products;
}

/**
 * One product for its own page: the product + a few similar ones
 * (same medicine group, or same category). product is null if not found.
 */
export async function getProduct(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return { product: null, similar: [] };
  const sameGroup = (p) =>
    product.subcategoryId ? p.subcategoryId === product.subcategoryId : p.categoryId === product.categoryId;
  const similar = products.filter((p) => p.id !== id && sameGroup(p)).slice(0, 8);
  return { product, similar };
}

// Makes text easy to compare: small letters, no accents (è → e),
// no apostrophes ("L'Oréal" → "loreal").
const simplify = (text) =>
  String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "");

// Other words that mean the same thing: French words customers often
// type, and the main medicine ingredients → the brand names that contain them.
const SAME_AS = {
  creme: ["cream"],
  shampooing: ["shampoo"],
  sirop: ["syrup"],
  gouttes: ["drops"],
  comprimes: ["tablets"],
  couches: ["diapers"],
  lait: ["milk"],
  hydratante: ["hydrat", "moistur"],
  hydratant: ["hydrat", "moistur"],
  bebe: ["baby"],
  solaire: ["spf", "sun"],
  cheveux: ["hair"],
  visage: ["face", "facial"],
  corps: ["body"],
  paracetamol: ["panadol", "adol", "tylenol", "solpadeine", "muscerol"],
  acetaminophen: ["panadol", "adol", "tylenol", "solpadeine", "muscerol"],
  ibuprofen: ["advil", "brufen", "ibugesic"],
  diclofenac: ["voltaren", "cataflam"],
};

// Does the text contain this word (or a word meaning the same)? Also
// accepts the word without a final "s": "vitamins" finds "Vitamin".
const hasWord = (text, word) => {
  const options = [word, ...(SAME_AS[word] || [])];
  if (word.length > 3 && word.endsWith("s")) options.push(word.slice(0, -1));
  return options.some((w) => text.includes(w));
};

/**
 * Search: every word typed must appear somewhere in the product's name,
 * brand, category, medicine group or that group's keywords (symptoms,
 * ingredients...). Word order, accents and capitals don't matter.
 * Products whose NAME matches come first.
 */
function searchProducts(value) {
  const words = simplify(value).split(/\s+/).filter(Boolean);
  if (words.length === 0) return products;

  const results = [];
  for (const p of products) {
    const brand = brands.find((b) => b.id === p.brandId);
    const category = categories.find((c) => c.id === p.categoryId);
    const group = subcategories.find((s) => s.id === p.subcategoryId);
    const name = simplify(`${p.name} ${brand?.name || ""}`);
    const everything = simplify(
      [p.name, brand?.name, category?.name, group?.name, group?.keywords].filter(Boolean).join(" ")
    );
    if (!words.every((w) => hasWord(everything, w))) continue;
    const nameMatch = words.every((w) => hasWord(name, w));
    results.push({ p, score: nameMatch ? 1 : 0 });
  }
  // best matches first, otherwise keep the normal order
  return results.sort((a, b) => b.score - a.score).map((r) => r.p);
}

// ------------------------------------------------------------
// SEARCH PREDICTIONS (the list that opens under the search box)
// ------------------------------------------------------------

// Every word the shop knows (product names, brands, categories,
// medicine words) — used to fix spelling mistakes like "panadl".
let knownWords = null;
function getKnownWords() {
  if (knownWords) return knownWords;
  const text = [
    ...products.map((p) => p.name),
    ...brands.map((b) => b.name),
    ...categories.map((c) => c.name),
    ...subcategories.map((g) => `${g.name} ${g.keywords || ""}`),
    ...Object.keys(SAME_AS),
  ].join(" ");
  knownWords = [...new Set(simplify(text).split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !/^\d+$/.test(w)))];
  return knownWords;
}

// The words that make up brand names ("avene", "eucerin", "pampers"...)
let brandWordSet = null;
const brandWords = () =>
  (brandWordSet ||= new Set(simplify(brands.map((b) => b.name).join(" ")).split(/[^a-z0-9]+/)));

// How many letters must change to turn word a into word b (typo distance)
export function typoDistance(a, b) {
  // (counts a change, a missing letter, an extra letter, or two swapped
  //  letters as ONE mistake each)
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/**
 * If a search finds nothing, try fixing spelling mistakes:
 * "panadl" → "panadol", "shampo" → "shampoo". Returns the corrected
 * text, or null if there is no good correction.
 */
export function suggestCorrection(value) {
  const words = simplify(value).split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const dictionary = getKnownWords();

  // close spellings for one word, nearest first (short words: 1 typo, longer: 2)
  const closeWords = (w) => {
    if (w.length < 3) return [];
    const allowed = w.length <= 5 ? 1 : 2;
    return dictionary
      .filter((d) => d !== w && Math.abs(d.length - w.length) <= allowed)
      .map((d) => ({ d, score: typoDistance(w, d) }))
      .filter((x) => x.score <= allowed)
      // nearest first; if two are equally close, prefer a brand name
      .sort((x, y) => x.score - y.score || brandWords().has(y.d) - brandWords().has(x.d))
      .slice(0, 5)
      .map((x) => x.d);
  };

  // 1) try fixing ONE word at a time, keep the first fix that finds products
  for (let i = 0; i < words.length; i++) {
    for (const fix of closeWords(words[i])) {
      const attempt = words.map((w, j) => (j === i ? fix : w)).join(" ");
      if (searchProducts(attempt).length > 0) return attempt;
    }
  }
  // 2) otherwise fix every word with its closest spelling
  const all = words.map((w) => closeWords(w)[0] || w).join(" ");
  return all !== words.join(" ") && searchProducts(all).length > 0 ? all : null;
}

/**
 * What to show under the search box while typing.
 * Returns { brands, categories, products, total, didYouMean }.
 */
export async function getSuggestions(value) {
  const q = simplify(value).trim();
  if (q.length < 2) return { brands: [], categories: [], products: [], total: 0, didYouMean: null };

  const startsOrContains = (name) => {
    const n = simplify(name);
    return n.startsWith(q) || n.split(/[^a-z0-9]+/).some((w) => w.startsWith(q)) || n.includes(q);
  };

  const found = searchProducts(value);
  const correction = found.length === 0 ? suggestCorrection(value) : null;
  const shown = correction ? searchProducts(correction) : found;

  return {
    brands: brands.filter((b) => startsOrContains(b.name)).slice(0, 3),
    categories: shopCategories.filter((c) => startsOrContains(c.name)).slice(0, 2),
    products: shown.slice(0, 6),
    total: shown.length,
    didYouMean: correction,
  };
}

/**
 * Save a new order. Returns the saved order (with its number).
 * Later: send it to your server instead of localStorage.
 */
export async function placeOrder(order) {
  const saved = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
  const newOrder = {
    ...order,
    id: `SAL-${Date.now().toString().slice(-6)}`,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  saved.push(newOrder);
  localStorage.setItem(ORDERS_KEY, JSON.stringify(saved));
  return newOrder;
}

/**
 * "Email me when it's back in stock" requests.
 * Today: saved in the browser only — NO email is sent yet.
 * Later: save to the stock_alerts table; the server emails everyone
 * waiting for a product the moment its in_stock becomes true.
 */
const ALERTS_KEY = "salhodia_stock_alerts";

export async function requestStockAlert({ productId, productName, email }) {
  const alerts = JSON.parse(localStorage.getItem(ALERTS_KEY) || "[]");
  const clean = email.trim().toLowerCase();
  const others = alerts.filter((a) => !(a.productId === productId && a.email === clean));
  others.push({ productId, productName, email: clean, createdAt: new Date().toISOString() });
  localStorage.setItem(ALERTS_KEY, JSON.stringify(others));
  return { productId, email: clean };
}

export async function cancelStockAlert({ productId, email }) {
  const alerts = JSON.parse(localStorage.getItem(ALERTS_KEY) || "[]");
  const clean = String(email || "").trim().toLowerCase();
  localStorage.setItem(
    ALERTS_KEY,
    JSON.stringify(alerts.filter((a) => !(a.productId === productId && a.email === clean)))
  );
}

/**
 * MEMBERS — demo version until the database is connected.
 * Accounts are kept in this browser. The password is never saved as
 * plain text: only a scrambled version (SHA-256 "hash" with a random
 * "salt") is kept, and sign in checks the typed password against it.
 * Later these two functions will call the server instead (passwords
 * then live in the real database) — nothing else has to change.
 */
const MEMBERS_KEY = "salhodia_members";

function loadMembers() {
  try {
    return JSON.parse(localStorage.getItem(MEMBERS_KEY)) || [];
  } catch {
    return [];
  }
}

// Turns "salt + password" into a long code that can't be turned back
async function hashPassword(password, salt) {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// What the website keeps about the signed-in member (never the password)
const publicInfo = (m) => ({ fullName: m.fullName, email: m.email });

export async function register({ fullName, email, password }) {
  const clean = String(email || "").trim().toLowerCase();
  // accounts made before passwords were saved can simply be made again
  const members = loadMembers().filter((m) => m.passwordHash);
  if (members.some((m) => m.email === clean)) {
    throw new Error("You already have an account with this email. Please sign in.");
  }
  const salt = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const member = {
    fullName: String(fullName || "").trim(),
    email: clean,
    salt,
    passwordHash: await hashPassword(String(password || ""), salt),
  };
  localStorage.setItem(MEMBERS_KEY, JSON.stringify([...members, member]));
  return publicInfo(member);
}

export async function signIn({ email, password }) {
  const clean = String(email || "").trim().toLowerCase();
  const member = loadMembers().find((m) => m.email === clean);
  if (!member) throw new Error("No account with this email yet. Please register first — it's free.");
  if (!member.passwordHash) {
    throw new Error("This account was made before passwords were saved. Please register again with the same email.");
  }
  if ((await hashPassword(String(password || ""), member.salt)) !== member.passwordHash) {
    throw new Error("Wrong password. Please try again.");
  }
  return publicInfo(member);
}

