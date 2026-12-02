// ============================================================
// HOME PAGE CONTENT — big banner slides and customer reviews.
// ============================================================

// Big banner at the top (swipe / arrows / auto-slide).
// "goTo" says what the "Shop now" button opens:
//   { type: "offers" }                       → all discounted products
//   { type: "category", value: "skin-care" } → one category
// image   = the photo on the left of the slide (in /public/hero)
// bgColor = the colour behind the text — same as the photo's right
//           edge, so the photo blends in without a line
// photoFocus = which part of the photo to keep if it must be trimmed
//              ("left center" keeps the left side, "right center" the right)
export const heroSlides = [
  {
    id: "slide-1",
    titleTop: "Flat 25% Off",
    titleBottom: "medicine order",
    code: "SAVE18",
    perk1: "Win Big Offers\nEvery Day",
    perk2: "Free delivery",
    icon: "Pill",
    image: "/hero/pills-banner.jpg",
    bgColor: "#d4ccca",
    photoFocus: "left center",
    goTo: { type: "offers" },
  },
  {
    id: "slide-2",
    titleTop: "Up to 30% Off",
    titleBottom: "daily wellness",
    code: "CARE30",
    perk1: "Verified\nPharmacy",
    perk2: "Fast Delivery",
    icon: "HeartPulse",
    image: "/hero/panadol-banner.jpg",
    bgColor: "#d4d3ce",
    photoFocus: "right center",
    goTo: { type: "category", value: "healthcare" },
  },
];

// Customer reviews (sample reviews — replace with real ones)
export const testimonials = [
  { id: "t-1", name: "Sarah M.", rating: 5, text: "Fast delivery, authentic pharmacy items, and helpful support whenever I need daily vitamins." },
  { id: "t-2", name: "Karim H.", rating: 5, text: "Uploading my prescription was easy and my order arrived the next day. Very convenient." },
  { id: "t-3", name: "Lina A.", rating: 5, text: "Great prices on skin care, and everything was well packed. I will order again." },
  { id: "t-4", name: "Omar K.", rating: 5, text: "The support team answered all my questions about dosage quickly and kindly." },
  { id: "t-5", name: "Maya R.", rating: 5, text: "I love that I can pay in USD or LBP. Simple website and fast checkout." },
  { id: "t-6", name: "Rami S.", rating: 5, text: "Found the baby care products I needed in one place. Delivery was on time." },
];
