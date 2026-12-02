import React, { useEffect, useState } from "react";
import {
  BadgeCheck,
  Bell,
  BellRing,
  Check,
  ChevronRight,
  CircleCheck,
  FileText,
  Info,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { getProduct } from "../services/api.js";
import { useData } from "../utils/useData.js";
import { useStore } from "../context/StoreContext.jsx";
import { categories } from "../data/categories.js";
import { subcategories } from "../data/subcategories.js";
import { brands } from "../data/brands.js";
import { describeProduct } from "../data/descriptions.js";
import { discountPercent } from "../utils/format.js";
import Price from "../components/Price.jsx";
import ProductImage from "../components/ProductImage.jsx";
import ProductCard from "../components/ProductCard.jsx";
import Carousel from "../components/Carousel.jsx";

// Customers without a limit can still type a big number; this just
// keeps the box sensible (they can always add more later).
const NO_LIMIT_MAX = 99;

// ============================================================
// One product's own page (opens when a product is clicked):
//   photo · name · price · stock · purchase limit · quantity ·
//   Add to cart · description · similar products
// ============================================================
export default function ProductPage({ route }) {
  const data = useData(() => getProduct(route.id), [route.id]);
  const { cart, addToCart, limitFor, isWished, toggleWish, prescription, pickPrescription } = useStore();
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Rule 3 — feedback: the button says "Added" for a moment
  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [justAdded]);

  // still loading (only for a split second)
  if (!data) return <section className="listing-page product-page" />;

  if (!data.product) {
    return (
      <section className="listing-page">
        <div className="container not-found">
          <h1>Product not found</h1>
          <p>This product doesn't exist (anymore).</p>
          <a className="btn-primary inline" href="#/">Back to the home page</a>
        </div>
      </section>
    );
  }

  const { product, similar } = data;
  const category = categories.find((c) => c.id === product.categoryId);
  const group = subcategories.find((g) => g.id === product.subcategoryId);
  const brand = brands.find((b) => b.id === product.brandId);
  const off = discountPercent(product.priceUsd, product.oldPriceUsd);
  const { text, notes } = describeProduct(product);

  // Purchase limit
  const limit = limitFor(product.id);
  const inCart = cart.find((i) => i.id === product.id)?.qty || 0;
  const canStillAdd = limit ? Math.max(0, limit - inCart) : NO_LIMIT_MAX;
  const maxQty = Math.max(1, canStillAdd);
  const safeQty = Math.min(qty, maxQty);
  const limitReached = limit && canStillAdd === 0;
  // Prescription medicine and no ordonnance uploaded yet → upload first
  const needsUpload = product.requiresPrescription && !prescription;

  return (
    <section className="listing-page product-page">
      <div className="container">
        {/* Rule 4 — navigate freely: every step is a link */}
        <nav className="breadcrumb" aria-label="You are here">
          <a href="#/">Home</a>
          <ChevronRight size={14} />
          <a href={`#/category/${category?.id}`}>{category?.name}</a>
          {group && (
            <>
              <ChevronRight size={14} />
              <span>{group.name}</span>
            </>
          )}
          <ChevronRight size={14} />
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="product-layout">
          {/* ---- Photo ---- */}
          <div className="product-photo">
            <ProductImage product={product} className="product-photo-box" />
          </div>

          {/* ---- Right side: buying box, then the description under it ---- */}
          <div className="product-side">
          <div className="product-info">
            {brand && (
              <a className="product-brand" href={`#/brand/${brand.id}`}>
                {brand.name}
              </a>
            )}
            <h1>{product.name}</h1>

            <div className="product-badges">
              {off && <span className="badge-discount">-{off}%</span>}
              {product.bestSellerRank && <span className="badge-best">Best seller</span>}
              {product.requiresPrescription && <span className="badge-rx">Prescription</span>}
            </div>

            <div className="product-page-price">
              <Price usd={product.priceUsd} className="price-big" />
              {off && <Price usd={product.oldPriceUsd} className="price-old" />}
            </div>

            <p className={`stock-line ${product.inStock ? "in" : "out"}`}>
              {product.inStock ? (
                <>
                  <CircleCheck size={16} /> In stock — ready for delivery
                </>
              ) : (
                <>Out of stock</>
              )}
            </p>

            {/* Rule 1 — clarity: say plainly whether there is a limit */}
            {limit ? (
              <div className="limit-box limited">
                <Info size={18} />
                <div>
                  <strong>
                    Limit: {limit} {limit === 1 ? "pack" : "packs"} per order
                  </strong>
                  <span>
                    {product.requiresPrescription
                      ? "Prescription medicines are sold in the quantity on your prescription."
                      : "For your safety, this medicine is limited per order."}
                    {inCart > 0 && ` You already have ${inCart} in your cart.`}
                  </span>
                </div>
              </div>
            ) : (
              <div className="limit-box">
                <Check size={18} />
                <div>
                  <strong>No purchase limit</strong>
                  <span>
                    Buy as many as you need.
                    {inCart > 0 && ` You already have ${inCart} in your cart.`}
                  </span>
                </div>
              </div>
            )}

            {product.inStock ? (
              <div className="buy-row">
                <div className="qty-box big" aria-label="Quantity">
                  <button
                    type="button"
                    aria-label="Less"
                    disabled={safeQty <= 1 || limitReached}
                    onClick={() => setQty(Math.max(1, safeQty - 1))}
                  >
                    <Minus size={16} />
                  </button>
                  <span>{limitReached ? 0 : safeQty}</span>
                  <button
                    type="button"
                    aria-label="More"
                    disabled={safeQty >= maxQty || limitReached}
                    title={safeQty >= maxQty && limit ? `At most ${limit} per order` : undefined}
                    onClick={() => setQty(Math.min(maxQty, safeQty + 1))}
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  type="button"
                  className={`btn-primary buy-btn ${justAdded ? "added" : ""}`}
                  disabled={limitReached && !justAdded}
                  onClick={() => {
                    if (justAdded) return;
                    const added = () => {
                      setJustAdded(true);
                      setQty(1);
                    };
                    // prescription medicine without an ordonnance → upload first, then add
                    if (needsUpload) {
                      pickPrescription(() => {
                        if (addToCart(product, safeQty, { prescriptionJustAdded: true }) > 0) added();
                      });
                      return;
                    }
                    if (addToCart(product, safeQty) > 0) added();
                  }}
                >
                  {/* "Added" first (feedback), then "Limit reached" if no more allowed */}
                  {justAdded ? (
                    <>
                      <Check size={18} /> Added to cart
                    </>
                  ) : limitReached ? (
                    "Limit reached"
                  ) : needsUpload ? (
                    <>
                      <FileText size={18} /> Upload prescription to buy
                    </>
                  ) : (
                    "Add to cart"
                  )}
                </button>
              </div>
            ) : (
              <button type="button" className="btn-primary buy-btn" onClick={() => toggleWish(product)}>
                {isWished(product.id) ? (
                  <>
                    <BellRing size={18} /> We'll email you
                  </>
                ) : (
                  <>
                    <Bell size={18} /> Notify me when available
                  </>
                )}
              </button>
            )}

            {/* Rule 1 — clarity: say exactly what is needed for this medicine */}
            {product.requiresPrescription && (
              <p className={`rx-note ${prescription ? "ok" : ""}`}>
                <FileText size={16} />
                {prescription
                  ? `Prescription attached: ${prescription.name} — you can add this medicine.`
                  : "Prescription medicine: upload your ordonnance (photo or PDF) to buy it. Our pharmacist checks it before delivery."}
              </p>
            )}

            <ul className="product-perks">
              <li>
                <Truck size={16} /> Free delivery
              </li>
              <li>
                <BadgeCheck size={16} /> 100% genuine
              </li>
              <li>
                <ShieldCheck size={16} /> Checked by our pharmacists
              </li>
            </ul>
          </div>

          {/* ---- Description (next to the photo, easy to read) ---- */}
          <div className="product-about">
            <h2>About this product</h2>
            <p>{text}</p>
            {notes.length > 0 && (
              <ul>
                {notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
          </div>
          </div>
        </div>

        {/* ---- Similar products ---- */}
        {similar.length > 0 && (
          <div className="product-similar">
            <div className="section-top-bar">
              <h2>Similar products</h2>
              <a className="link-btn" href={`#/category/${category?.id}`}>
                See all in {category?.name} →
              </a>
            </div>
            <Carousel label="similar products">
              {similar.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </Carousel>
          </div>
        )}
      </div>
    </section>
  );
}
