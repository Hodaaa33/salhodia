// Turns a USD price into text, in the currency the customer chose.
//   formatPrice(12.5, "USD", 89000) → "$12.50"
//   formatPrice(12.5, "LBP", 89000) → "1,113,000 LBP"  (12.5 × 89,000 = 1,112,500,
//                                       rounded to the nearest 1,000)
export function formatPrice(usd, currency, lbpPerUsd) {
  if (currency === "LBP") {
    const lbp = Math.round((usd * lbpPerUsd) / 1000) * 1000;
    return `${lbp.toLocaleString("en-US")} LBP`;
  }
  return `$${usd.toFixed(2)}`;
}

// "-20%" from the old and new price
export function discountPercent(priceUsd, oldPriceUsd) {
  if (!oldPriceUsd || oldPriceUsd <= priceUsd) return null;
  return Math.round(((oldPriceUsd - priceUsd) / oldPriceUsd) * 100);
}
