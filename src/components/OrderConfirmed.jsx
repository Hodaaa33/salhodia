import React from "react";
import { CircleCheck, FileCheck, Phone, Truck } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { formatPrice } from "../utils/format.js";
import { site } from "../data/site.js";

const PAYMENT = { cash: "Cash on delivery", card: "Card on delivery" };

// ============================================================
// "Order confirmed" screen, shown right after "Place order".
// Built with the 5 interface rules:
//   1 Clarity        — big tick + "Your order is confirmed" + the order number
//   2 Consistency    — same green, buttons and rows as the cart
//   3 Feedback       — a short summary of exactly what was ordered and paid
//   4 User control   — "Continue shopping" closes it; nothing happens without the customer
//   5 Less to think  — only 3 short "what happens next" steps, nothing else
// ============================================================
export default function OrderConfirmed({ order, onClose }) {
  const { currency } = useStore();
  const money = (usd) => formatPrice(usd, currency, site.lbpPerUsd);
  const count = order.items.reduce((n, i) => n + i.qty, 0);
  const needsRx = order.items.some((i) => i.requiresPrescription);

  const nextSteps = [
    needsRx && { icon: FileCheck, text: "Our pharmacist checks your prescription." },
    { icon: Phone, text: <>We call you on <strong>{order.customer.phone}</strong> to confirm.</> },
    { icon: Truck, text: "We deliver to your door." },
  ].filter(Boolean);

  return (
    <div className="drawer-body done-box order-confirmed" aria-live="polite">
      <CircleCheck size={56} className="done-icon" />
      <h4>Your order is confirmed</h4>
      <p className="order-number">
        Order number <strong>{order.id}</strong>
      </p>

      {/* what was ordered (feedback) */}
      <dl className="order-summary">
        <div>
          <dt>Items</dt>
          <dd>{count === 1 ? "1 item" : `${count} items`}</dd>
        </div>
        <div>
          <dt>Payment</dt>
          <dd>{PAYMENT[order.paymentMethod] || order.paymentMethod}</dd>
        </div>
        <div>
          <dt>Deliver to</dt>
          <dd>{order.customer.address}</dd>
        </div>
        <div className="grand">
          <dt>Total</dt>
          <dd>{money(order.totalUsd)}</dd>
        </div>
      </dl>

      {/* what happens next (clarity, less to think about) */}
      <h5 className="next-title">What happens next</h5>
      <ol className="next-steps">
        {nextSteps.map(({ icon: StepIcon, text }, i) => (
          <li key={i}>
            <span className="next-icon" aria-hidden="true">
              <StepIcon size={16} />
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ol>

      <button type="button" className="btn-primary" onClick={onClose}>
        Continue shopping
      </button>
    </div>
  );
}
