import React, { useEffect, useState } from "react";
import { CircleCheck, Info, ScanText, ShoppingCart } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { findMedicines, isPhoto, readPrescriptionPhoto } from "../utils/readPrescription.js";
import Price from "./Price.jsx";
import ProductImage from "./ProductImage.jsx";

// Each photo is read only once, even if the panel is closed and opened again
const readings = new Map(); // File → { found, text }

// ============================================================
// "Found on your prescription" (inside the My prescription panel)
// Reads the uploaded PHOTO, lists the medicines we recognised with a
// tick box each, and adds the ticked ones to the cart in one click.
// Rule 4 — user control: nothing goes in the cart without the click.
// ============================================================
export default function PrescriptionFinder() {
  const { prescription, cart, addToCart, limitFor, showToast, setDrawer, setRxPanelOpen } = useStore();
  const [state, setState] = useState({ status: "idle" }); // idle | reading | done | failed | pdf
  const [choice, setChoice] = useState({}); // row index → chosen product id
  const [ticked, setTicked] = useState({}); // row index → true/false

  useEffect(() => {
    if (!prescription) return setState({ status: "idle" });
    if (!isPhoto(prescription)) return setState({ status: "pdf" });

    const ready = (reading) => {
      setState({ status: "done", ...reading });
      setChoice(Object.fromEntries(reading.found.map((f, i) => [i, f.product.id])));
      setTicked(Object.fromEntries(reading.found.map((f, i) => [i, f.product.inStock])));
    };
    if (readings.has(prescription)) return ready(readings.get(prescription));

    let stillHere = true;
    setState({ status: "reading", progress: 0 });
    readPrescriptionPhoto(prescription, (progress) => stillHere && setState({ status: "reading", progress }))
      .then((text) => {
        const reading = { found: findMedicines(text), text };
        readings.set(prescription, reading);
        if (stillHere) ready(reading);
      })
      .catch(() => stillHere && setState({ status: "failed" }));
    return () => {
      stillHere = false;
    };
  }, [prescription]);

  if (state.status === "idle") return null;

  if (state.status === "pdf") {
    return (
      <p className="rx-finder-note">
        <Info size={16} /> We can only read <strong>photos</strong> of a prescription automatically. For a PDF,
        please find your medicines with the search bar.
      </p>
    );
  }

  if (state.status === "reading") {
    const percent = Math.round((state.progress || 0) * 100);
    return (
      <div className="rx-finder" aria-live="polite">
        <h4 className="rx-section-title">
          <ScanText size={16} /> Reading your prescription…
        </h4>
        <div className="rx-progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${Math.max(5, percent)}%` }} />
        </div>
        <p className="rx-muted">This takes a few seconds. The photo stays on your device.</p>
      </div>
    );
  }

  if (state.status === "failed") {
    return (
      <p className="rx-finder-note">
        <Info size={16} /> We couldn't read this photo. Please find your medicines with the search bar.
      </p>
    );
  }

  // ---- done ----
  const { found } = state;
  if (found.length === 0) {
    return (
      <p className="rx-finder-note">
        <Info size={16} /> We couldn't recognise any medicine names on this photo (handwriting can be hard to read).
        Please try a clearer, well-lit photo, or find them with the search bar.
      </p>
    );
  }

  const rows = found.map((f, i) => {
    const product = f.alternatives.find((p) => p.id === choice[i]) || f.product;
    const inCart = cart.find((c) => c.id === product.id)?.qty || 0;
    const limit = limitFor(product.id);
    // can it still be added? (in stock, and the "max per order" not reached yet)
    const canAdd = product.inStock && !(limit && inCart >= limit);
    return { ...f, i, product, inCart, limit, canAdd };
  });
  // a medicine already in the cart can be added again (one more pack), unless it has reached its limit
  const toAdd = rows.filter((r) => ticked[r.i] && r.canAdd);
  const allInCart = rows.every((r) => r.inCart > 0 || !r.product.inStock);

  const addAll = () => {
    let added = 0;
    for (const r of toAdd) added += addToCart(r.product, 1, { quiet: true }) > 0 ? 1 : 0;
    // untick them, so the same click doesn't add them twice by mistake (tick again to add one more)
    setTicked((t) => ({ ...t, ...Object.fromEntries(toAdd.map((r) => [r.i, false])) }));
    showToast(
      added === 1 ? "1 medicine added to your cart" : `${added} medicines added to your cart`,
      {
        label: "View cart",
        onClick: () => {
          setRxPanelOpen(false);
          setDrawer("cart");
        },
      }
    );
  };

  return (
    <div className="rx-finder">
      <h4 className="rx-section-title">
        <ScanText size={16} /> Found on your prescription ({found.length})
      </h4>
      <p className="rx-muted">Please check: handwriting can be misread. Untick anything that's wrong.</p>

      {rows.map((r) => (
        <div className={`rx-found ${ticked[r.i] ? "on" : ""}`} key={r.i}>
          <input
            type="checkbox"
            checked={Boolean(ticked[r.i]) && r.canAdd}
            disabled={!r.canAdd}
            onChange={(e) => setTicked((t) => ({ ...t, [r.i]: e.target.checked }))}
            aria-label={`Add ${r.product.name}`}
          />
          <ProductImage product={r.product} className="line-img" />
          <div className="rx-found-info">
            <strong>{r.product.name}</strong>
            <span className="rx-read">We read: “{r.read}”</span>
            {r.alternatives.length > 1 && (
              <select
                value={r.product.id}
                onChange={(e) => setChoice((c) => ({ ...c, [r.i]: e.target.value }))}
                aria-label="Choose the right form or dose"
              >
                {r.alternatives.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
            <span className="rx-found-meta">
              <Price usd={r.product.priceUsd} />
              {!r.product.inStock && <em className="out">Out of stock</em>}
              {r.inCart > 0 && (
                <em className="in">
                  <CircleCheck size={13} /> In cart{r.inCart > 1 ? ` × ${r.inCart}` : ""}
                </em>
              )}
              {r.product.inStock && !r.canAdd && <em className="limit">Max {r.limit} per order</em>}
            </span>
          </div>
        </div>
      ))}

      <button type="button" className="btn-primary rx-add-all" disabled={toAdd.length === 0} onClick={addAll}>
        {toAdd.length > 0 ? (
          <>
            <ShoppingCart size={16} /> Add {toAdd.length} to cart
          </>
        ) : allInCart ? (
          <>
            <CircleCheck size={16} /> All added to cart
          </>
        ) : (
          "Tick a medicine to add it"
        )}
      </button>
    </div>
  );
}
