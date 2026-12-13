import React, { useEffect, useRef, useState } from "react";
import { Bell, BellRing, CircleAlert, CircleCheck, FileText, Minus, Plus, Tag, Trash2, X } from "lucide-react";
import OrderConfirmed from "./OrderConfirmed.jsx";
import { products } from "../data/products.js";
import { useStore } from "../context/StoreContext.jsx";
import { placeOrder } from "../services/api.js";
import { site } from "../data/site.js";
import Price from "./Price.jsx";
import ProductImage from "./ProductImage.jsx";
import { FieldError, useFormCheck } from "../utils/formCheck.jsx";

// Side panel that slides in from the right.
// Shows the Cart (with checkout) or the "Notify Me" list.
export default function CartDrawer() {
  const store = useStore();
  const { drawer, setDrawer } = store;
  const [step, setStep] = useState("items"); // "items" | "checkout" | "done"
  const [placedOrder, setPlacedOrder] = useState(null);
  const [error, setError] = useState("");

  // Every time the panel opens, start at the item list
  useEffect(() => {
    if (drawer) {
      setStep("items");
      setError("");
    }
  }, [drawer]);

  // Close with the Escape key
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e) => e.key === "Escape" && setDrawer(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer, setDrawer]);

  if (!drawer) return null;

  return (
    <div className="drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setDrawer(null)}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={drawer === "cart" ? "Cart" : "Notify Me"}>
        <div className="drawer-head">
          <h3>
            {drawer === "wishlist" ? "Notify Me" : step === "checkout" ? "Checkout" : step === "done" ? "Thank you!" : "Your cart"}
          </h3>
          <button type="button" className="modal-close static" aria-label="Close" onClick={() => setDrawer(null)}>
            <X size={18} />
          </button>
        </div>

        {drawer === "wishlist" && <WishlistBody />}
        {drawer === "cart" && step === "items" && <CartItems onCheckout={() => setStep("checkout")} />}
        {drawer === "cart" && step === "checkout" && (
          <CheckoutForm
            // signing in / out while it is open refills the form with the right person's details
            key={store.member?.email || "guest"}
            error={error}
            setError={setError}
            onBack={() => setStep("items")}
            onDone={(order) => {
              setPlacedOrder(order);
              setStep("done");
            }}
          />
        )}
        {drawer === "cart" && step === "done" && placedOrder && (
          <OrderConfirmed order={placedOrder} onClose={() => setDrawer(null)} />
        )}
      </aside>
    </div>
  );
}

function CartItems({ onCheckout }) {
  const { cart, changeQty, removeFromCart, cartTotalUsd, setDrawer, limitFor } = useStore();

  // Rule 1 — clarity: an empty cart says what to do next
  if (cart.length === 0) {
    return (
      <div className="drawer-body empty-state">
        <p>
          <strong>Your cart is empty.</strong>
          <br />
          Browse our best-selling medicines or search for a product.
        </p>
        <button
          type="button"
          className="btn-primary inline"
          onClick={() => {
            setDrawer(null);
            window.location.hash = "#/category/medicine";
          }}
        >
          Start shopping
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="drawer-body">
        {cart.map((item) => (
          <div className="line-item" key={item.id}>
            <ProductImage product={item} className="line-img" />
            <div className="line-info">
              <strong>{item.name}</strong>
              {item.requiresPrescription && <span className="badge-rx">Prescription needed</span>}
              <Price usd={item.priceUsd} className="line-price" />
              <div className="qty-row">
                <div className="qty-box">
                  <button type="button" aria-label="Less" onClick={() => changeQty(item.id, -1)}>
                    <Minus size={14} />
                  </button>
                  <span>{item.qty}</span>
                  <button
                    type="button"
                    aria-label="More"
                    disabled={Boolean(limitFor(item.id)) && item.qty >= limitFor(item.id)}
                    onClick={() => changeQty(item.id, 1)}
                  >
                    <Plus size={14} />
                  </button>
                </div>
                {/* Rule 1 — say the limit plainly, right where the quantity is */}
                {limitFor(item.id) && <span className="limit-note">Max {limitFor(item.id)} per order</span>}
              </div>
            </div>
            <button type="button" className="line-remove" aria-label="Remove" onClick={() => removeFromCart(item.id)}>
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <div className="drawer-foot">
        <Totals subtotal={cartTotalUsd} />
        <button type="button" className="btn-primary" onClick={onCheckout}>
          Checkout
        </button>
      </div>
    </>
  );
}

function Totals({ subtotal, promo = null, discount = 0 }) {
  return (
    <div className="totals">
      <CurrencySwitch />
      <div>
        <span>Subtotal</span>
        <Price usd={subtotal} />
      </div>
      {promo && discount > 0 && (
        <div className="discount">
          <span>Discount ({promo.code} · {promo.percent}%)</span>
          <span>
            −<Price usd={discount} />
          </span>
        </div>
      )}
      <div>
        <span>Delivery</span>
        {site.deliveryFeeUsd > 0 ? <Price usd={site.deliveryFeeUsd} /> : <span className="free">Free</span>}
      </div>
      <div className="grand">
        <span>Total</span>
        <Price usd={subtotal - discount + site.deliveryFeeUsd} />
      </div>
    </div>
  );
}

// "Show prices in: [$ USD] [LBP]" — the same choice as the USD button in the
// header, so changing it here changes the prices everywhere (rule 2 — consistency).
// The chosen one is filled green, so you always see which is on (rule 3 — feedback).
function CurrencySwitch() {
  const { currency, setCurrency } = useStore();
  const options = [
    { code: "USD", label: "$ USD" },
    { code: "LBP", label: "LBP" },
  ];
  return (
    <div className="currency-switch">
      <span id="currency-switch-label">Show prices in</span>
      <div role="group" aria-labelledby="currency-switch-label">
        {options.map((o) => (
          <button
            type="button"
            key={o.code}
            className={currency === o.code ? "on" : ""}
            aria-pressed={currency === o.code}
            onClick={() => setCurrency(o.code)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

// Our own warnings for the checkout form (see utils/formCheck.jsx)
const CHECKOUT_MESSAGES = {
  fullName: "Please write your full name.",
  phone: {
    empty: "Please write your phone number so our driver can call you.",
    wrong: "This phone number doesn't look right. Example: +961 70 123 456",
  },
  address: {
    empty: "Please write your delivery address: city, street, building and floor.",
    wrong: "Please add more details: city, street, building and floor.",
  },
};

// "Discount code" box in the checkout.
// Rule 3 — feedback: says right away if the code worked or why not.
// Rule 4 — user control: an applied code can be removed.
function PromoBox({ promo, onApply }) {
  const { member, setAuthOpen } = useStore();
  const [text, setText] = useState("");
  const [problem, setProblem] = useState(null); // { message, needsSignIn }

  const apply = () => {
    const typed = text.trim().toUpperCase();
    if (!typed) return setProblem({ message: "Please write your discount code." });
    const found = site.promoCodes.find((p) => p.code === typed);
    if (!found) return setProblem({ message: `“${typed}” isn't a valid code. Check the spelling.` });
    if (found.membersOnly && !member) {
      return setProblem({ message: `${found.code} is for members. Sign in to use it.`, needsSignIn: true });
    }
    setProblem(null);
    setText("");
    onApply(found);
  };

  if (promo) {
    return (
      <div className="promo-applied" role="status">
        <CircleCheck size={18} />
        <span>
          <strong>{promo.code}</strong> applied — {promo.percent}% off your order
        </span>
        <button type="button" className="link-btn danger" onClick={() => onApply(null)}>
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className={`promo-box ${problem ? "has-error" : ""}`}>
      <span className="promo-label">Discount code</span>
      <div className="promo-row">
        <span className="promo-input">
          <Tag size={16} aria-hidden="true" />
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setProblem(null);
            }}
            onKeyDown={(e) => {
              // Enter applies the code (it doesn't place the order)
              if (e.key === "Enter") {
                e.preventDefault();
                apply();
              }
            }}
            placeholder="e.g. SAVE18"
            aria-label="Discount code"
            autoComplete="off"
          />
        </span>
        <button type="button" className="btn-small promo-apply" onClick={apply}>
          Apply
        </button>
      </div>
      {problem && (
        <span className="field-error" role="alert">
          <CircleAlert size={14} aria-hidden="true" /> {problem.message}
          {problem.needsSignIn && (
            <button type="button" className="link-btn promo-signin" onClick={() => setAuthOpen(true)}>
              Sign in
            </button>
          )}
        </span>
      )}
    </div>
  );
}

function CheckoutForm({ onBack, onDone, error, setError }) {
  const { cart, cartTotalUsd, currency, prescription, clearCart, setPrescription, member } = useStore();
  const [busy, setBusy] = useState(false);
  const [promo, setPromo] = useState(null); // the applied code, e.g. { code: "SAVE18", percent: 18 }
  // a members-only code stops working if the customer signs out
  const activePromo = promo && (!promo.membersOnly || member) ? promo : null;
  const discount = activePromo ? Math.round(cartTotalUsd * activePromo.percent) / 100 : 0;
  const needsRx = cart.some((i) => i.requiresPrescription);
  const { errors, check, onInput } = useFormCheck(CHECKOUT_MESSAGES);
  const rxRef = useRef(null);
  const [rxAttention, setRxAttention] = useState(false); // the box flashes once

  // Rule 5 — less to remember: fill in the details so customers don't type them again.
  //   • a signed-in member → their name from the account, plus the phone and
  //     address from THEIR last order (kept per account, so two people sharing
  //     one computer never see each other's address)
  //   • a guest → the details from the last guest order in this browser
  const savedKey = member ? `salhodia_customer_${member.email.toLowerCase()}` : "salhodia_customer";
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(savedKey)) || null;
    } catch {
      return null;
    }
  })();
  const firstName = member?.fullName.split(" ")[0];
  const filledHint = member
    ? saved
      ? `Signed in as ${firstName} — we filled in your details from your last order. Change anything you need.`
      : `Signed in as ${firstName} — we filled in your name. Add your phone and address once, we'll remember them.`
    : saved && "We filled in your details from your last order — change anything you need.";

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!check(e.currentTarget)) return;
    if (needsRx && !prescription) {
      setError("Some items need a prescription. Please upload your ordonnance (photo or PDF) above.");
      // Rule 3 — feedback: slide to the prescription box and make it flash
      rxRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      setRxAttention(false);
      requestAnimationFrame(() => setRxAttention(true));
      return;
    }
    const form = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    try {
      const order = await placeOrder({
        customer: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          notes: form.notes.trim(),
        },
        items: cart.map((i) => ({
          productId: i.id,
          name: i.name,
          qty: i.qty,
          priceUsd: i.priceUsd,
          requiresPrescription: Boolean(i.requiresPrescription),
        })),
        subtotalUsd: cartTotalUsd,
        promoCode: activePromo?.code || null,
        discountUsd: discount,
        deliveryFeeUsd: site.deliveryFeeUsd,
        totalUsd: cartTotalUsd - discount + site.deliveryFeeUsd,
        currencyShown: currency,
        paymentMethod: form.payment,
        prescriptionFileName: prescription?.name || null,
      });
      localStorage.setItem(
        savedKey,
        JSON.stringify({ fullName: form.fullName.trim(), phone: form.phone.trim(), address: form.address.trim() })
      );
      clearCart();
      setPrescription(null);
      onDone(order);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="form drawer-form" onSubmit={onSubmit} onInput={onInput} noValidate>
      <div className="drawer-body">
        {filledHint && <p className="form-hint">{filledHint}</p>}
        <label className={errors.fullName ? "has-error" : ""}>
          Full name
          <input name="fullName" required autoComplete="name" defaultValue={saved?.fullName || member?.fullName || ""} />
          <FieldError text={errors.fullName} />
        </label>
        <label className={errors.phone ? "has-error" : ""}>
          Phone number
          <input name="phone" type="tel" required pattern="[0-9+ ]{7,15}" placeholder="+961 70 123 456" autoComplete="tel" defaultValue={saved?.phone || ""} />
          <FieldError text={errors.phone} />
        </label>
        <label className={errors.address ? "has-error" : ""}>
          Delivery address
          <textarea
            name="address"
            required
            minLength={10}
            rows={2}
            placeholder="City, street, building, floor"
            autoComplete="street-address"
            defaultValue={saved?.address || ""}
          />
          {errors.address ? (
            <FieldError text={errors.address} />
          ) : (
            <span className="field-hint">Write the city, street, building and floor so our driver finds you easily.</span>
          )}
        </label>
        <label>
          Notes (optional)
          <textarea name="notes" rows={2} />
        </label>

        <PromoBox promo={activePromo} onApply={setPromo} />

        <fieldset className="pay-options">
          <legend>Payment</legend>
          <label className="radio">
            <input type="radio" name="payment" value="cash" defaultChecked /> Cash on delivery
          </label>
          <label className="radio">
            <input type="radio" name="payment" value="card" /> Card on delivery
          </label>
        </fieldset>

        {needsRx && (
          <div
            ref={rxRef}
            className={`rx-note ${prescription ? "ok" : ""} ${rxAttention && !prescription ? "attention" : ""}`}
            onAnimationEnd={() => setRxAttention(false)}
          >
            <FileText size={16} />
            <span className="rx-note-text">
              {prescription ? `Prescription attached: ${prescription.name}` : "Prescription needed for some items"}
            </span>
            <label className="btn-small rx-upload">
              {prescription ? "Change" : "Upload"}
              <input
                type="file"
                accept="image/*,.pdf"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setPrescription(file);
                  setError("");
                }}
              />
            </label>
          </div>
        )}

        {error && <p className="form-note">{error}</p>}
      </div>

      <div className="drawer-foot">
        <Totals subtotal={cartTotalUsd} promo={activePromo} discount={discount} />
        <div className="btn-row">
          <button type="button" className="btn-ghost" onClick={onBack}>
            Back
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? "Placing your order…" : "Place order"}
          </button>
        </div>
      </div>
    </form>
  );
}

function WishlistBody() {
  const { wishlist, removeFromWishlist, addToCart, setNotifyProduct } = useStore();

  if (wishlist.length === 0) {
    return (
      <div className="drawer-body empty-state">
        <p>
          Nothing here yet. When a medicine is out of stock, tap <strong>Notify me</strong> and
          we'll email you as soon as it's available.
        </p>
      </div>
    );
  }

  return (
    <div className="drawer-body">
      {wishlist.map((saved) => {
        // Always use today's stock and price, not the ones from when it was saved
        const live = products.find((p) => p.id === saved.id);
        const item = live ? { ...saved, ...live } : saved;
        const inStock = Boolean(live?.inStock);

        return (
          <div className="line-item" key={item.id}>
            <ProductImage product={item} className="line-img" />
            <div className="line-info">
              <strong>{item.name}</strong>
              <Price usd={item.priceUsd} className="line-price" />

              {inStock ? (
                <>
                  {saved.notifyEmail && <span className="back-badge">Back in stock!</span>}
                  <button type="button" className="btn-small" onClick={() => addToCart(item)}>
                    Add to cart
                  </button>
                </>
              ) : saved.notifyEmail ? (
                <span className="alert-note">
                  <BellRing size={14} /> We'll email {saved.notifyEmail}
                </span>
              ) : (
                <button type="button" className="btn-small" onClick={() => setNotifyProduct(item)}>
                  <Bell size={12} /> Notify me
                </button>
              )}
            </div>
            <button
              type="button"
              className="line-remove"
              aria-label="Remove"
              onClick={() => removeFromWishlist(item.id)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
