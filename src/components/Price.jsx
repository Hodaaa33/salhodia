import React from "react";
import { useStore } from "../context/StoreContext.jsx";
import { site } from "../data/site.js";
import { formatPrice } from "../utils/format.js";

// Shows a USD price in the currency the customer picked (USD or LBP)
export default function Price({ usd, className = "" }) {
  const { currency } = useStore();
  return <span className={className}>{formatPrice(usd, currency, site.lbpPerUsd)}</span>;
}
