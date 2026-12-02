// ============================================================
// Reads the website's data files (src/data/*.js) and writes
// 02_insert_data.sql, so the database holds exactly the same
// products, brands, categories... as the website.
//
// Run it with:   node database/make_insert_data.mjs
// ============================================================

import { writeFileSync } from "node:fs";
import { site } from "../src/data/site.js";
import { categories } from "../src/data/categories.js";
import { subcategories } from "../src/data/subcategories.js";
import { brands } from "../src/data/brands.js";
import { products } from "../src/data/products.js";
import { heroSlides, testimonials } from "../src/data/content.js";
import { describeProduct } from "../src/data/descriptions.js";

// Turn a JavaScript value into SQL text: 'text', 12.5, TRUE, NULL
const sql = (value) => {
  if (value === null || value === undefined || value === "") return "NULL";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") return String(value);
  return `'${String(value).replace(/'/g, "''")}'`;
};

// description text = main paragraph + the extra notes, as on the website
const describeText = (p) => {
  const { text, notes } = describeProduct(p);
  return [text, ...notes].join(" ");
};

const insert = (table, columns, rows) =>
  `INSERT INTO ${table} (${columns.join(", ")}) VALUES\n` +
  rows.map((r) => `    (${r.map(sql).join(", ")})`).join(",\n") +
  ";\n";

const parts = [
  `-- ============================================================
-- SALHODIA ONLINE PHARMACY — PostgreSQL database
-- File 2 of 3: FILL THE TABLES WITH DATA
--
-- Made automatically from the website's src/data files by
-- make_insert_data.mjs — do not edit by hand, edit the data
-- files and run the script again.
-- ============================================================

SET client_encoding = 'UTF8';
`,

  "-- 1. Store settings",
  insert(
    "store_settings",
    ["id", "name", "tagline", "slogan", "founded_year", "phone", "email", "address", "default_currency", "lbp_per_usd", "delivery_fee_usd"],
    [[1, site.name, site.tagline, site.slogan, site.foundedYear, site.phone, site.email, site.address, site.defaultCurrency, site.lbpPerUsd, site.deliveryFeeUsd]]
  ),

  "-- 2. Categories",
  insert(
    "categories",
    ["category_id", "name", "icon", "menu_place", "description"],
    categories.map((c) => [c.id, c.name, c.icon, c.inMenu, c.description])
  ),

  "-- 2b. Subcategories (medicine groups)",
  insert(
    "subcategories",
    ["subcategory_id", "category_id", "name", "icon", "keywords"],
    subcategories.map((s) => [s.id, s.categoryId, s.name, s.icon, s.keywords])
  ),

  "-- 3. Brands",
  insert(
    "brands",
    ["brand_id", "name", "tagline", "logo_path"],
    brands.map((b) => [b.id, b.name, b.tagline, b.logo])
  ),

  "-- 4. Products",
  insert(
    "products",
    ["product_id", "name", "category_id", "subcategory_id", "brand_id", "price_usd", "old_price_usd", "in_stock", "requires_prescription", "max_per_order", "best_seller_rank", "image_path", "description"],
    products.map((p) => [p.id, p.name, p.categoryId, p.subcategoryId, p.brandId, p.priceUsd, p.oldPriceUsd, p.inStock, p.requiresPrescription, p.maxPerOrder ?? null, p.bestSellerRank ?? null, p.image, describeText(p)])
  ),

  "-- 5. Hero slides (big banner)",
  insert(
    "hero_slides",
    ["slide_id", "title_top", "title_bottom", "promo_code", "perk1", "perk2", "icon", "image_path", "bg_color", "go_to_type", "go_to_value", "sort_order"],
    heroSlides.map((s, i) => [s.id, s.titleTop, s.titleBottom, s.code, s.perk1.replace("\n", " "), s.perk2, s.icon, s.image, s.bgColor, s.goTo.type, s.goTo.value, i + 1])
  ),

  "-- 6. Testimonials",
  insert(
    "testimonials",
    ["testimonial_id", "customer_name", "rating", "review_text"],
    testimonials.map((t) => [t.id, t.name, t.rating, t.text])
  ),

  "-- 7-10. Customers, orders, order items and stock alerts start empty:\n-- they are filled by the website when people use it.\n",
];

const outFile = new URL("./02_insert_data.sql", import.meta.url);
writeFileSync(outFile, parts.join("\n"), "utf8");
console.log(
  `Wrote 02_insert_data.sql: ${categories.length} categories, ${subcategories.length} subcategories, ${brands.length} brands, ` +
    `${products.length} products, ${heroSlides.length} slides, ${testimonials.length} testimonials`
);
