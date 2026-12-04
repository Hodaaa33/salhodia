// ============================================================
// SITE INFO — the pharmacy's own details.
// Change the text here and the whole website updates.
// (Later this becomes the "settings" table in the database.)
// ============================================================

export const site = {
  name: "Salhodia",
  tagline: "Online pharmacy",
  slogan: "Your health, delivered with care.",
  foundedYear: 1985,

  // Sample contact details — replace with your real ones
  phone: "+961 00 000 000",
  email: "contact@example.com",
  address: "Beirut, Lebanon",
  // New orders are sent to the pharmacist on WhatsApp (country code 961 + number, no "+" or spaces)
  pharmacistWhatsApp: "96171762892",
  pharmacistWhatsAppShown: "+961 71 762 892",
  social: {
    facebook: "https://facebook.com",
    instagram: "https://instagram.com",
  },

  // Money settings
  defaultCurrency: "USD",
  lbpPerUsd: 89000, // how many LBP = 1 USD (update when the rate changes)
  deliveryFeeUsd: 0, // 0 = free delivery on all orders

  // Discount codes typed in the checkout "Discount code" box.
  // membersOnly = the customer must be signed in to use it.
  promoCodes: [{ code: "SAVE18", percent: 18, membersOnly: true }],
};

// The 4 boxes under the big banner
export const benefits = [
  { icon: "CreditCard", title: "Secure Payment", subtitle: "ALL CARDS ACCEPTED" },
  { icon: "Headphones", title: "Online Support", subtitle: "TECHNICAL 24/7" },
  { icon: "Truck", title: "Free Shipping", subtitle: "ON ALL ORDERS" },
  { icon: "Percent", title: "Members Save 18%", subtitle: "SIGN IN & USE CODE SAVE18" },
];

// About Us numbers (sample — replace with your real ones)
export const aboutStats = [
  { value: "40+", label: "Years of care" },
  { value: "1M+", label: "Happy customers" },
  { value: "25", label: "Branches" },
];

export const aboutPoints = [
  { icon: "ShieldCheck", text: "Licensed pharmacists" },
  { icon: "BadgeCheck", text: "100% genuine products" },
  { icon: "Truck", text: "Fast home delivery" },
  { icon: "Clock", text: "Support 7 days a week" },
];
