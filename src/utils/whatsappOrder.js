import { site } from "../data/site.js";
import { formatPrice } from "./format.js";

// ============================================================
// Send a new order to the pharmacist on WhatsApp (free, no server).
//
// How it works: we open WhatsApp (the app on a phone, WhatsApp Web on
// a computer) on the pharmacist's chat with the whole order already
// written. The customer only presses "Send".
// WhatsApp doesn't let a website send by itself or attach a file to a
// link, so the prescription photo is sent like this:
//   • computer: the photo is copied → the customer pastes it (Ctrl+V)
//   • phone: the phone's "Share" menu → WhatsApp → the pharmacist
// ============================================================

const usd = (n) => formatPrice(n, "USD", site.lbpPerUsd);
const lbp = (n) => formatPrice(n, "LBP", site.lbpPerUsd);

const PAYMENT = { cash: "Cash on delivery", card: "Card on delivery" };

// The order written in a clear, organised way (*bold* works in WhatsApp)
export function orderMessage(order) {
  const date = new Date(order.createdAt).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const c = order.customer;
  const count = order.items.reduce((n, i) => n + i.qty, 0);
  const needsRx = order.items.some((i) => i.requiresPrescription);

  const lines = [
    `🧾 *NEW ORDER ${order.id}*`,
    `📅 ${date}`,
    "",
    "👤 *CUSTOMER*",
    `Name: ${c.fullName}`,
    `Phone: ${c.phone}`,
    `Address: ${c.address}`,
  ];
  if (c.notes) lines.push(`Notes: ${c.notes}`);

  lines.push("", `💊 *ITEMS* (${count})`);
  order.items.forEach((item, n) => {
    lines.push(`${n + 1}. ${item.name}${item.requiresPrescription ? "  ℞" : ""}`);
    lines.push(`    ${item.qty} × ${usd(item.priceUsd)} = ${usd(item.qty * item.priceUsd)}`);
  });

  lines.push("", "💰 *PAYMENT*", `Subtotal: ${usd(order.subtotalUsd)}`);
  if (order.discountUsd > 0) lines.push(`Discount (${order.promoCode}): −${usd(order.discountUsd)}`);
  lines.push(`Delivery: ${order.deliveryFeeUsd > 0 ? usd(order.deliveryFeeUsd) : "Free"}`);
  lines.push(`*TOTAL: ${usd(order.totalUsd)}*  (${lbp(order.totalUsd)})`);
  lines.push(`Method: ${PAYMENT[order.paymentMethod] || order.paymentMethod}`);

  lines.push("");
  if (needsRx) {
    lines.push("📄 *PRESCRIPTION NEEDED* (℞ items)");
    lines.push(`File: ${order.prescriptionFileName || "—"} (sent in this chat)`);
  } else {
    lines.push("📄 Prescription: not needed");
  }
  return lines.join("\n");
}

// Link that opens the pharmacist's chat with the message written in
export function whatsAppLink(text) {
  return `https://wa.me/${site.pharmacistWhatsApp}?text=${encodeURIComponent(text)}`;
}

export const isPhoto = (file) => Boolean(file) && file.type.startsWith("image/");

// A phone (or tablet) that can share files to WhatsApp from the website
export function canShareFile(file) {
  if (!file || !navigator.canShare) return false;
  const touch = window.matchMedia?.("(pointer: coarse)").matches;
  try {
    return touch && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

// Phone: open the "Share" menu with the prescription (the customer picks WhatsApp → pharmacist)
export function sharePrescription(file, orderId) {
  return navigator.share({ files: [file], text: `Prescription for order ${orderId}` });
}

// Computer: put the photo on the clipboard so it can be pasted (Ctrl+V) in the chat.
// Must be called straight from a click. Returns true when it worked.
export async function copyPhoto(file) {
  if (!isPhoto(file) || !navigator.clipboard?.write || !window.ClipboardItem) return false;
  try {
    // clipboards only accept PNG pictures, so we redraw the photo as a PNG
    const png = (async () => {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height)); // not too big to send
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return new Promise((done) => canvas.toBlob(done, "image/png"));
    })();
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    return true;
  } catch {
    return false;
  }
}

// Saves the file on the computer (for a PDF, which can't be pasted)
export function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement("a"), { href: url, download: file.name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
