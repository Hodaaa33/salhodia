import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { StoreProvider } from "./context/StoreContext.jsx";
import "./styles.css";

// ---- One-time clean-up (runs once in each browser, before the website starts) ----
// Removes the demo accounts people registered, who is signed in, the saved
// orders, and the checkout details remembered from the last order.
// To clean again later, change CLEAN_UP to a new name (e.g. "cleanup-2").
const CLEAN_UP = "cleanup-1";
if (localStorage.getItem("salhodia_cleanup") !== CLEAN_UP) {
  ["salhodia_members", "salhodia_member", "salhodia_orders", "salhodia_customer"].forEach((key) =>
    localStorage.removeItem(key)
  );
  localStorage.setItem("salhodia_cleanup", CLEAN_UP);
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </React.StrictMode>
);
