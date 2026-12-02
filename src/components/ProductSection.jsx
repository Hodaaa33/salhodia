import React from "react";
import { getProducts, suggestCorrection } from "../services/api.js";
import { useData } from "../utils/useData.js";
import { categories } from "../data/categories.js";
import { brands } from "../data/brands.js";
import { products as allProducts } from "../data/products.js";
import Carousel from "./Carousel.jsx";
import ProductCard from "./ProductCard.jsx";

// Works out the section title from what the customer picked
function titleFor(filter) {
  if (filter.type === "best-sellers") return categories.find((c) => c.id === filter.value)?.name;
  if (filter.type === "category") return categories.find((c) => c.id === filter.value)?.name;
  if (filter.type === "brand") return brands.find((b) => b.id === filter.value)?.name;
  if (filter.type === "offers") return "Offers";
  if (filter.type === "search") return `Results for “${filter.value}”`;
  return "Products";
}

// A row of product cards on the home page (Medicine, Health & Wellness...)
// or the search results. A category row has a "See all" link to its
// own page; the search results have a "Clear search" button.
export default function ProductSection({ filter, onReset, onSearch, sectionId }) {
  const products = useData(() => getProducts(filter), [filter.type, filter.value]);
  // A category row (or its best-sellers) links to the full category page
  const isCategory = filter.type === "category" || filter.type === "best-sellers";
  const categoryTotal = allProducts.filter((p) => p.categoryId === filter.value).length;

  return (
    <section id={sectionId} className="catalog-section">
      <div className="container">
        <div className="section-top-bar">
          <h2>{titleFor(filter)}</h2>
          <div className="section-top-right">
            {products && (
              <span className="section-count">
                {filter.type === "best-sellers"
                  ? "Best sellers"
                  : `${products.length} ${products.length === 1 ? "item" : "items"}`}
              </span>
            )}
            {isCategory ? (
              <a className="link-btn" href={`#/category/${filter.value}`}>
                See all {categoryTotal} →
              </a>
            ) : (
              <button type="button" className="link-btn" onClick={onReset}>
                Clear search
              </button>
            )}
          </div>
        </div>

        {products && products.length === 0 && (
          <div className="empty-state">
            <p>No products found. Try another word or category.</p>
            {/* spelling mistake? offer the corrected word */}
            {filter.type === "search" && suggestCorrection(filter.value) && onSearch && (
              <button type="button" className="btn-small" onClick={() => onSearch(suggestCorrection(filter.value), true)}>
                Did you mean “{suggestCorrection(filter.value)}”?
              </button>
            )}
          </div>
        )}

        {/* Search results: a grid showing EVERY result at once (nothing to scroll) */}
        {products && products.length > 0 && filter.type === "search" && (
          <div className="listing-grid search-grid">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Category rows on the home page: a sliding row with arrows */}
        {products && products.length > 0 && filter.type !== "search" && (
          <Carousel label="products">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </Carousel>
        )}
      </div>
    </section>
  );
}
