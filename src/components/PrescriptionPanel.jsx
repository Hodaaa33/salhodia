import React, { useMemo, useState } from "react";
import { Check, CircleCheck, FileText, Search, X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { useEscape } from "../utils/useEscape.js";
import { products } from "../data/products.js";
import { navigate } from "../utils/router.js";
import Price from "./Price.jsx";
import ProductImage from "./ProductImage.jsx";
import PrescriptionFinder from "./PrescriptionFinder.jsx";

// Every medicine that needs a prescription (same list as the website data)
const RX_MEDICINES = products.filter((p) => p.requiresPrescription);

const simplify = (t) =>
  String(t || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

// ============================================================
// "My prescription" panel — opens after uploading a prescription
// from the floating button (or when clicking it again):
//   • the attached file (change / remove)
//   • prescription medicines already in the cart
//   • every medicine that needs a prescription, with a search box,
//     so the customer adds the ones written on their ordonnance
// ============================================================
export default function PrescriptionPanel() {
  const {
    rxPanelOpen,
    setRxPanelOpen,
    prescription,
    setPrescription,
    pickPrescription,
    showToast,
    cart,
    addToCart,
    limitFor,
    setDrawer,
  } = useStore();
  const [query, setQuery] = useState("");
  const close = () => setRxPanelOpen(false);
  useEscape(rxPanelOpen, close);

  const shown = useMemo(() => {
    const words = simplify(query).split(/\s+/).filter(Boolean);
    return RX_MEDICINES.filter((p) => words.every((w) => simplify(p.name).includes(w)));
  }, [query]);

  if (!rxPanelOpen) return null;

  const inCart = cart.filter((i) => i.requiresPrescription);
  const qtyInCart = (id) => cart.find((i) => i.id === id)?.qty || 0;

  return (
    <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <aside className="drawer rx-panel" role="dialog" aria-modal="true" aria-label="My prescription">
        <div className="drawer-head">
          <h3>My prescription</h3>
          <button type="button" className="modal-close static" aria-label="Close" onClick={close}>
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {/* ---- the attached file ---- */}
          {prescription ? (
            <div className="rx-file">
              <span className="rx-file-icon" aria-hidden="true">
                <FileText size={22} />
              </span>
              <div className="rx-file-info">
                <strong>{prescription.name}</strong>
                <span>
                  <CircleCheck size={13} /> Added — our pharmacist checks it before delivery
                </span>
              </div>
              <div className="rx-file-actions">
                <button type="button" className="link-btn" onClick={() => pickPrescription()}>
                  Change
                </button>
                <button
                  type="button"
                  className="link-btn danger"
                  onClick={() => {
                    const file = prescription;
                    setPrescription(null);
                    showToast("Prescription removed", { label: "Undo", onClick: () => setPrescription(file) });
                  }}
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <div className="rx-file empty">
              <p>No prescription added. Upload your ordonnance (photo or PDF) to add prescription medicines.</p>
              <button type="button" className="btn-primary inline" onClick={() => pickPrescription()}>
                <FileText size={16} /> Upload prescription
              </button>
            </div>
          )}

          {/* ---- medicines read from the photo (handwriting) ---- */}
          <PrescriptionFinder />

          {/* ---- already in the cart ---- */}
          <h4 className="rx-section-title">In your cart</h4>
          {inCart.length === 0 ? (
            <p className="rx-muted">No prescription medicines in your cart yet — add them from the list below.</p>
          ) : (
            <ul className="rx-incart">
              {inCart.map((i) => (
                <li key={i.id}>
                  <Check size={14} /> {i.name} <span>× {i.qty}</span>
                </li>
              ))}
            </ul>
          )}

          {/* ---- every medicine that needs a prescription ---- */}
          <h4 className="rx-section-title">Medicines that need a prescription</h4>
          <p className="rx-muted">Missing something? Find it here and add it.</p>
          <label className="rx-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a medicine, e.g. Glucophage"
              aria-label="Find a prescription medicine"
            />
          </label>

          {shown.length === 0 && <p className="rx-muted">No prescription medicine matches “{query}”.</p>}

          {shown.map((p) => {
            const q = qtyInCart(p.id);
            const limit = limitFor(p.id);
            const full = limit && q >= limit;
            return (
              <div className="line-item rx-line" key={p.id}>
                <ProductImage product={p} className="line-img" />
                <div className="line-info">
                  <button
                    type="button"
                    className="rx-name"
                    onClick={() => {
                      close();
                      navigate(`#/product/${p.id}`);
                    }}
                  >
                    {p.name}
                  </button>
                  <Price usd={p.priceUsd} className="line-price" />
                  {limit && <span className="limit-note">Max {limit} per order</span>}
                </div>
                {q > 0 ? (
                  <span className={`rx-added ${full ? "full" : ""}`}>
                    <Check size={14} /> In cart{q > 1 ? ` × ${q}` : ""}
                  </span>
                ) : (
                  <button
                    type="button"
                    className="btn-small"
                    disabled={!prescription || !p.inStock}
                    title={!prescription ? "Upload your prescription first" : undefined}
                    onClick={() => addToCart(p)}
                  >
                    {p.inStock ? "Add" : "Out of stock"}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div className="drawer-foot">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              close();
              setDrawer("cart");
            }}
          >
            View cart ({cart.reduce((n, i) => n + i.qty, 0)})
          </button>
        </div>
      </aside>
    </div>
  );
}
