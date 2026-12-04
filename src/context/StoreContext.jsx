import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { site } from "../data/site.js";
import { products as allProducts } from "../data/products.js";

// Most packs one order may contain (null = no limit). Read from the
// product data, so a limit changed in products.js applies right away.
export const limitFor = (id) => allProducts.find((p) => p.id === id)?.maxPerOrder || null;
const limitMessage = (limit) =>
  `Limit reached: you can buy at most ${limit} ${limit === 1 ? "pack" : "packs"} of this medicine per order`;
import { cancelStockAlert, requestStockAlert } from "../services/api.js";

// ============================================================
// STORE — things every part of the site needs to share:
// cart, wishlist, currency, prescription, pop-up messages,
// and which side panel / window is open.
// Cart, wishlist and currency are remembered in the browser,
// so they are still there after a page refresh.
// ============================================================

const StoreContext = createContext(null);

// Read a saved value from the browser (or use the fallback)
function loadSaved(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => loadSaved("salhodia_cart", []));
  const [wishlist, setWishlist] = useState(() => loadSaved("salhodia_wishlist", []));
  const [currency, setCurrency] = useState(() =>
    loadSaved("salhodia_currency", site.defaultCurrency)
  );
  const [prescription, setPrescription] = useState(null); // the chosen file
  // Pop-up message at the bottom: { message, action } — action is an
  // optional button such as { label: "Undo", onClick } (rule: user control)
  const [toast, setToast] = useState(null);
  const [drawer, setDrawer] = useState(null); // null | "cart" | "wishlist"
  const [authOpen, setAuthOpen] = useState(false);
  // The signed-in member ({ fullName, email }) or null
  const [member, setMember] = useState(() => loadSaved("salhodia_member", null));
  // "Prescription required" window: { product, qty, onAdded } or null
  const [rxPrompt, setRxPrompt] = useState(null);
  // "My prescription" panel (opened from the floating prescription button)
  const [rxPanelOpen, setRxPanelOpen] = useState(false);
  const toastTimer = useRef(null);

  // Remember cart / wishlist / currency whenever they change
  useEffect(() => localStorage.setItem("salhodia_cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("salhodia_wishlist", JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => localStorage.setItem("salhodia_currency", JSON.stringify(currency)), [currency]);

  const showToast = (message, action = null) => {
    setToast({ message, action });
    clearTimeout(toastTimer.current);
    // messages with an "Undo" button stay longer, so there is time to click it
    toastTimer.current = setTimeout(() => setToast(null), action ? 5000 : 2600);
  };
  const hideToast = () => {
    clearTimeout(toastTimer.current);
    setToast(null);
  };

  // ---- Prescription (ordonnance) ----
  // Keep the chosen file (photo or PDF, max 10 MB). Returns true if accepted.
  const acceptPrescription = (chosen) => {
    if (!chosen) return false;
    if (chosen.size > 10 * 1024 * 1024) {
      showToast("File is too big (max 10 MB)");
      return false;
    }
    setPrescription(chosen);
    showToast(`Prescription added: ${chosen.name}`);
    return true;
  };

  // Opens the "choose a file" window. afterPick runs once a file is accepted
  // (used to add the medicine to the cart right after uploading).
  const pickPrescription = (afterPick) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*,.pdf";
    input.onchange = () => {
      const chosen = input.files?.[0];
      if (acceptPrescription(chosen) && afterPick) afterPick(chosen);
    };
    input.click();
  };

  // ---- Cart ----
  // Add to the cart (qty packs). Medicines with a limit can't go over it.
  // Returns how many were really added (0 if the limit is already reached).
  const addToCart = (product, qty = 1, options = {}) => {
    // Prescription medicines need the ordonnance first: open the
    // "Prescription required" window (components/PrescriptionPrompt.jsx)
    if (product.requiresPrescription && !prescription && !options.prescriptionJustAdded) {
      setRxPrompt({ product, qty, onAdded: options.onAdded });
      return 0;
    }
    const limit = limitFor(product.id);
    const inCart = cart.find((i) => i.id === product.id)?.qty || 0;
    const canAdd = limit ? Math.max(0, Math.min(qty, limit - inCart)) : qty;
    if (canAdd === 0) {
      if (!options.quiet) showToast(limitMessage(limit));
      return 0;
    }
    // (the limit is checked again here, on the very latest cart, so even
    //  two very fast clicks can never go over it)
    const capped = (n) => (limit ? Math.min(n, limit) : n);
    setCart((items) => {
      const existing = items.find((i) => i.id === product.id);
      if (existing) {
        return items.map((i) => (i.id === product.id ? { ...i, qty: capped(i.qty + canAdd) } : i));
      }
      return [
        ...items,
        {
          id: product.id,
          name: product.name,
          priceUsd: product.priceUsd,
          categoryId: product.categoryId,
          image: product.image || "",
          requiresPrescription: product.requiresPrescription,
          qty: canAdd,
        },
      ];
    });
    if (options.onAdded) options.onAdded(canAdd);
    if (options.quiet) return canAdd; // (the caller shows one message for several medicines)
    const viewCart = { label: "View cart", onClick: () => setDrawer("cart") };
    if (canAdd < qty) {
      showToast(`Added ${canAdd} only — at most ${limit} per order for this medicine`, viewCart);
    } else {
      showToast(`Added ${canAdd > 1 ? canAdd + " × " : ""}"${product.name}" to your cart`, viewCart);
    }
    return canAdd;
  };

  // Remove a line from the cart — with "Undo" in the message
  const removeFromCart = (id) => {
    const index = cart.findIndex((i) => i.id === id);
    if (index === -1) return;
    const removed = cart[index];
    setCart((items) => items.filter((i) => i.id !== id));
    showToast(`Removed "${removed.name}" from your cart`, {
      label: "Undo",
      onClick: () =>
        setCart((items) => {
          if (items.some((i) => i.id === id)) return items;
          const copy = [...items];
          copy.splice(Math.min(index, copy.length), 0, removed); // back in the same place
          return copy;
        }),
    });
  };

  const changeQty = (id, amount) => {
    const item = cart.find((i) => i.id === id);
    if (item && item.qty + amount <= 0) return removeFromCart(id); // going to 0 = remove (with Undo)
    const limit = limitFor(id);
    if (item && limit && item.qty + amount > limit) return showToast(limitMessage(limit));
    setCart((items) => items.map((i) => (i.id === id ? { ...i, qty: i.qty + amount } : i)));
  };
  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const cartTotalUsd = cart.reduce((sum, i) => sum + i.qty * i.priceUsd, 0);

  // ---- "Notify Me" list (called wishlist inside the code) ----
  // The wishlist is mainly for OUT-OF-STOCK items: the customer leaves
  // an email and we tell them when the item is available again.
  const isWished = (id) => wishlist.some((w) => w.id === id);

  const addToWishlist = (product, notifyEmail = "") => {
    setWishlist((list) => [
      ...list.filter((w) => w.id !== product.id),
      {
        id: product.id,
        name: product.name,
        priceUsd: product.priceUsd,
        categoryId: product.categoryId,
        image: product.image || "",
        requiresPrescription: product.requiresPrescription,
        notifyEmail, // "" = no email alert
      },
    ]);
  };

  const removeFromWishlist = (id) => {
    const item = wishlist.find((w) => w.id === id);
    if (!item) return;
    if (item.notifyEmail) cancelStockAlert({ productId: id, email: item.notifyEmail });
    setWishlist((list) => list.filter((w) => w.id !== id));
    showToast(`Removed "${item.name}" from Notify Me`, {
      label: "Undo",
      onClick: () => {
        setWishlist((list) => (list.some((w) => w.id === id) ? list : [...list, item]));
        if (item.notifyEmail) {
          requestStockAlert({ productId: id, productName: item.name, email: item.notifyEmail });
        }
      },
    });
  };

  // Heart button: out-of-stock → ask for email first; in stock → just save
  const toggleWish = (product) => {
    if (isWished(product.id)) return removeFromWishlist(product.id);
    if (!product.inStock) return setNotifyProduct(product);
    addToWishlist(product);
    showToast("Added to Notify Me");
  };

  // Members: sign in / out (remembered in this browser)
  const signInMember = (m) => {
    setMember(m);
    localStorage.setItem("salhodia_member", JSON.stringify(m));
    showToast(`Welcome, ${m.fullName.split(" ")[0] || "member"}!`);
  };
  const signOutMember = () => {
    setMember(null);
    localStorage.removeItem("salhodia_member");
    showToast("You are signed out");
  };

  // The "email me when available" window
  const [notifyProduct, setNotifyProduct] = useState(null);
  const [savedEmail, setSavedEmail] = useState(() => loadSaved("salhodia_email", ""));

  const confirmStockAlert = async (product, email) => {
    const { email: clean } = await requestStockAlert({
      productId: product.id,
      productName: product.name,
      email,
    });
    addToWishlist(product, clean);
    setSavedEmail(clean);
    localStorage.setItem("salhodia_email", JSON.stringify(clean));
    setNotifyProduct(null);
    showToast(`We'll email ${clean} when it's available`);
  };

  // ---- Currency ----
  const toggleCurrency = () => {
    const next = currency === "USD" ? "LBP" : "USD";
    setCurrency(next);
    showToast(`Prices now shown in ${next}`);
  };

  const value = {
    cart,
    cartCount,
    limitFor,
    cartTotalUsd,
    addToCart,
    changeQty,
    removeFromCart,
    clearCart,
    wishlist,
    isWished,
    toggleWish,
    removeFromWishlist,
    notifyProduct,
    setNotifyProduct,
    savedEmail,
    confirmStockAlert,
    currency,
    setCurrency,
    toggleCurrency,
    prescription,
    setPrescription,
    acceptPrescription,
    pickPrescription,
    rxPrompt,
    rxPanelOpen,
    setRxPanelOpen,
    setRxPrompt,
    toast,
    showToast,
    hideToast,
    drawer,
    setDrawer,
    authOpen,
    setAuthOpen,
    member,
    signInMember,
    signOutMember,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
