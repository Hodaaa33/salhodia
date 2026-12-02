import React, { useEffect, useState } from "react";
import { Bell, BellRing, Check, FileText } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { brands } from "../data/brands.js";
import { discountPercent } from "../utils/format.js";
import Price from "./Price.jsx";
import ProductImage from "./ProductImage.jsx";

export default function ProductCard({ product }) {
  const { addToCart, isWished, toggleWish, cart, limitFor, prescription, pickPrescription } = useStore();
  // Prescription medicine and no ordonnance uploaded yet → upload first
  const needsUpload = product.requiresPrescription && !prescription;
  const link = `#/product/${product.id}`;

  // Purchase limit (some medicines): at the limit, the button says so
  const limit = limitFor(product.id);
  const inCart = cart.find((i) => i.id === product.id)?.qty || 0;
  const atLimit = Boolean(limit) && inCart >= limit;
  const brand = brands.find((b) => b.id === product.brandId);
  const off = discountPercent(product.priceUsd, product.oldPriceUsd);
  const wished = isWished(product.id);

  // Rule 3 — immediate feedback: the button says "Added" for a moment
  const [justAdded, setJustAdded] = useState(false);
  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1500);
    return () => clearTimeout(timer);
  }, [justAdded]);

  return (
    <article className={`product-card ${product.inStock ? "" : "is-out"}`}>
      <div className="product-badges">
        {off && <span className="badge-discount">-{off}%</span>}
        {!product.inStock && <span className="badge-stock">Out of stock</span>}
        {product.requiresPrescription && (
          <span className="badge-rx" title="Prescription medicine: upload your ordonnance (photo or PDF) to buy it">
            Prescription
          </span>
        )}
      </div>

      {/* photo and name open the product's own page */}
      <a href={link} className="product-link" aria-label={`${product.name} — details`}>
        <ProductImage product={product} />
      </a>

      {brand && <span className="product-brand">{brand.name}</span>}
      <h3 className="product-title">
        <a href={link}>{product.name}</a>
      </h3>

      <div className="product-price-row">
        <Price usd={product.priceUsd} className="price-now" />
        {off && <Price usd={product.oldPriceUsd} className="price-old" />}
      </div>
      {limit && <span className="limit-note">Max {limit} per order</span>}

      {product.inStock && needsUpload && !justAdded ? (
        <button
          type="button"
          className="add-cart-btn rx-upload-btn"
          title="Upload your prescription (photo or PDF) — then this medicine is added to your cart"
          onClick={() =>
            pickPrescription(() => {
              if (addToCart(product, 1, { prescriptionJustAdded: true }) > 0) setJustAdded(true);
            })
          }
        >
          <FileText size={14} /> UPLOAD PRESCRIPTION
        </button>
      ) : product.inStock ? (
        <button
          type="button"
          className={`add-cart-btn ${justAdded ? "added" : ""} ${atLimit && !justAdded ? "at-limit" : ""}`}
          title={atLimit ? `You can buy at most ${limit} per order` : undefined}
          onClick={() => {
            if (addToCart(product) > 0) setJustAdded(true);
          }}
        >
          {justAdded ? (
            <>
              <Check size={14} /> ADDED
            </>
          ) : atLimit ? (
            "LIMIT REACHED"
          ) : (
            "ADD TO CART"
          )}
        </button>
      ) : wished ? (
        // Already waiting for this one
        <button type="button" className="add-cart-btn notify-on" onClick={() => toggleWish(product)}>
          <BellRing size={14} /> WE'LL EMAIL YOU
        </button>
      ) : (
        <button type="button" className="add-cart-btn notify-btn" onClick={() => toggleWish(product)}>
          <Bell size={14} /> NOTIFY ME
        </button>
      )}
    </article>
  );
}
