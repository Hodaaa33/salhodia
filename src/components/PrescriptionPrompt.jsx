import React from "react";
import { FileText, X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { useEscape } from "../utils/useEscape.js";
import ProductImage from "./ProductImage.jsx";

// ============================================================
// "Prescription required" window.
// Opens when a customer clicks "Add to cart" on a prescription
// medicine without having added a prescription yet. It tells them
// to add the prescription first; after uploading, the medicine is
// added to the cart automatically.
// ============================================================
export default function PrescriptionPrompt() {
  const { rxPrompt, setRxPrompt, pickPrescription, addToCart } = useStore();
  const close = () => setRxPrompt(null);
  useEscape(Boolean(rxPrompt), close);

  if (!rxPrompt) return null;
  const { product, qty, onAdded } = rxPrompt;

  const upload = () =>
    pickPrescription(() => {
      addToCart(product, qty, { prescriptionJustAdded: true, onAdded });
      close();
    });

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal rx-modal" role="dialog" aria-modal="true" aria-labelledby="rx-title">
        <button type="button" className="modal-close" aria-label="Close" onClick={close}>
          <X size={18} />
        </button>

        <div className="notify-head">
          <span className="notify-bell rx-icon" aria-hidden="true">
            <FileText size={22} />
          </span>
          <h3 id="rx-title">Prescription required</h3>
        </div>

        <div className="notify-product">
          <ProductImage product={product} className="line-img" />
          <div>
            <strong>{product.name}</strong>
            <span className="badge-rx">Prescription medicine</span>
          </div>
        </div>

        <p className="rx-modal-text">
          Please <strong>add your prescription (ordonnance)</strong> before adding this medicine to your cart.
        </p>
        <ul className="rx-modal-list">
          <li>A clear photo or a PDF of your doctor's prescription (max 10 MB).</li>
          <li>One prescription covers all the prescription medicines in your order.</li>
          <li>Our pharmacist checks it before your order is delivered.</li>
        </ul>

        <div className="btn-row">
          <button type="button" className="btn-ghost" onClick={close}>
            Cancel
          </button>
          <button type="button" className="btn-primary" onClick={upload}>
            <FileText size={16} /> Upload prescription
          </button>
        </div>
      </div>
    </div>
  );
}
