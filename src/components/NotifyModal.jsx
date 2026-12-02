import React, { useState } from "react";
import { useEscape } from "../utils/useEscape.js";
import { BellRing, X } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import ProductImage from "./ProductImage.jsx";

// Small window: "This item is out of stock — leave your email
// and we will tell you when it is available again."
export default function NotifyModal() {
  const { notifyProduct, setNotifyProduct, savedEmail, confirmStockAlert } = useStore();
  const [busy, setBusy] = useState(false);

  useEscape(Boolean(notifyProduct), () => setNotifyProduct(null));

  if (!notifyProduct) return null;

  const close = () => setNotifyProduct(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setBusy(true);
    try {
      await confirmStockAlert(notifyProduct, email);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Email me when available">
        <button type="button" className="modal-close" aria-label="Close" onClick={close}>
          <X size={18} />
        </button>

        <div className="notify-head">
          <span className="notify-bell" aria-hidden="true">
            <BellRing size={22} />
          </span>
          <h3>Email me when it's available</h3>
        </div>

        <div className="notify-product">
          <ProductImage product={notifyProduct} className="line-img" />
          <div>
            <strong>{notifyProduct.name}</strong>
            <span className="badge-stock">Out of stock</span>
          </div>
        </div>

        <form className="form" onSubmit={onSubmit}>
          <label>
            Your email
            <input
              name="email"
              type="email"
              required
              autoFocus
              defaultValue={savedEmail}
              placeholder="name@example.com"
              autoComplete="email"
            />
          </label>
          <p className="notify-hint">
            We'll add it to your Notify Me list and send you one email as soon as it's back in stock.
          </p>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Notify me"}
          </button>
        </form>
      </div>
    </div>
  );
}
