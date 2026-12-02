// ============================================================
// CATEGORIES table
// id          = short unique name (used in links and by products)
// inMenu      = "main" (always visible row) or "dropdown" (inside ☰)
// description = short text shown at the top of the category page
// ============================================================

export const categories = [
  { id: "medicine", name: "Medicine", icon: "Pill", inMenu: "main",
    description: "Pain relief, allergy, cold & flu and everyday medicines — checked by our licensed pharmacists." },
  { id: "lab-tests", name: "Lab Tests", icon: "TestTube", inMenu: "main",
    description: "Book trusted lab tests with home sample collection and get your results online." },
  { id: "healthcare", name: "Health & Wellness", icon: "HeartPulse", inMenu: "dropdown",
    description: "Vitamins, supplements and daily essentials to keep you and your family healthy." },
  { id: "body-care", name: "Body Care", icon: "Bath", inMenu: "dropdown",
    description: "Gentle cleansers, lotions and creams for healthy, comfortable skin from head to toe." },
  { id: "skin-care", name: "Skin Care", icon: "Sparkles", inMenu: "dropdown",
    description: "Dermatologist-recommended cleansers, serums and sun protection for every skin type." },
  { id: "hair-care", name: "Hair Care", icon: "Wind", inMenu: "dropdown",
    description: "Shampoos, masks and scalp treatments for hair loss, dandruff and damaged hair." },
  { id: "baby-care", name: "Baby Care", icon: "Baby", inMenu: "dropdown",
    description: "Diapers, baby milk, bottles, bath time and gentle care for your little one." },
  { id: "mens-care", name: "Men's Care", icon: "Scissors", inMenu: "dropdown",
    description: "Grooming kits, beard balms and everyday care made for men." },
  { id: "protein-supplements", name: "Protein Supplements", icon: "Dumbbell", inMenu: "dropdown",
    description: "Whey and plant protein, creatine and bars to support your training and recovery." },
];

// Only the categories that have at least one product — used in the menus,
// so customers never open an empty page. (A category with no products yet,
// e.g. Lab Tests, comes back by itself as soon as a product is added to it.)
import { products } from "./products.js";
export const shopCategories = categories.filter((c) => products.some((p) => p.categoryId === c.id));
