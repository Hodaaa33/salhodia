// ============================================================
// BRANDS table
// logo = path to the brand photo inside the /public folder.
//        Only brands WITH a photo are shown in "Shop by Brand" on
//        the home page; every brand still has its own page and
//        appears in the Brand filter.
// ============================================================

export const brands = [
  // Brands with a banner photo
  { id: "la-roche-posay", name: "La Roche-Posay", tagline: "Sun care & sensitive skin", icon: "Sparkles", logo: "/brands/la-roche-posay.webp" },
  { id: "avene", name: "Avène", tagline: "Thermal water skin care", icon: "Sparkles", logo: "/brands/avene.webp" },
  { id: "cerave", name: "CeraVe", tagline: "Cleansers & moisturisers", icon: "Bath", logo: "/brands/cerave.webp" },
  { id: "ducray", name: "Ducray", tagline: "Hair & scalp care", icon: "Wind", logo: "/brands/ducray.webp" },
  { id: "eucerin", name: "Eucerin", tagline: "Dermatological body care", icon: "Bath", logo: "/brands/eucerin.webp" },
  { id: "vichy", name: "Vichy", tagline: "Skin & scalp care", icon: "Sparkles", logo: "/brands/vichy.webp" },

  // Skin, hair & body
  { id: "uriage", name: "Uriage", tagline: "Thermal water skin care", icon: "Sparkles", logo: "" },
  { id: "sebamed", name: "Sebamed", tagline: "Sensitive skin care", icon: "Bath", logo: "" },
  { id: "klorane", name: "Klorane", tagline: "Botanical body & hair care", icon: "Leaf", logo: "" },
  { id: "dr-organic", name: "Dr Organic", tagline: "Natural body care", icon: "Leaf", logo: "" },
  { id: "oils-of-nature", name: "Oils of Nature", tagline: "Natural body care", icon: "Leaf", logo: "" },
  { id: "rene-furterer", name: "René Furterer", tagline: "Hair care", icon: "Wind", logo: "" },
  { id: "kerastase", name: "Kérastase", tagline: "Professional hair care", icon: "Wind", logo: "" },
  { id: "phyto", name: "Phyto", tagline: "Plant-based hair care", icon: "Wind", logo: "" },

  // Baby
  { id: "optimal", name: "Optimal", tagline: "Baby care & home health devices", icon: "Baby", logo: "" },
  { id: "pampers", name: "Pampers", tagline: "Diapers", icon: "Baby", logo: "" },
  { id: "aptamil", name: "Aptamil", tagline: "Baby milk", icon: "Baby", logo: "" },
  { id: "babybio", name: "Babybio", tagline: "Organic baby milk", icon: "Baby", logo: "" },
  { id: "chicco", name: "Chicco", tagline: "Baby feeding", icon: "Baby", logo: "" },
  { id: "mustela", name: "Mustela", tagline: "Baby skin care", icon: "Baby", logo: "" },
  { id: "mother-sparsh", name: "Mother Sparsh", tagline: "Natural baby care", icon: "Baby", logo: "" },

  // Supplements & protein
  { id: "esi", name: "ESI", tagline: "Food supplements", icon: "HeartPulse", logo: "" },
  { id: "herb-pharm", name: "Herb Pharm", tagline: "Herbal supplements", icon: "Leaf", logo: "" },
  { id: "advancis", name: "Advancis", tagline: "Joint supplements", icon: "HeartPulse", logo: "" },
  { id: "now-foods", name: "NOW", tagline: "Sports nutrition", icon: "Dumbbell", logo: "" },
  { id: "biotechusa", name: "BioTechUSA", tagline: "Sports nutrition", icon: "Dumbbell", logo: "" },
  // Batch 2 — skin, hair & body
  { id: "matriskin", name: "Matriskin", tagline: "Anti-ageing skin care", icon: "Sparkles", logo: "" },
  { id: "soskin", name: "Soskin", tagline: "Professional skin care", icon: "Sparkles", logo: "" },
  { id: "cosrx", name: "COSRX", tagline: "Korean skin care", icon: "Sparkles", logo: "" },
  { id: "numbuzin", name: "Numbuzin", tagline: "Korean skin care", icon: "Sparkles", logo: "" },
  { id: "filorga", name: "Filorga", tagline: "Anti-ageing skin care", icon: "Sparkles", logo: "" },
  { id: "revuele", name: "Revuele", tagline: "Hair & skin care", icon: "Wind", logo: "" },
  { id: "headshock", name: "Headshock", tagline: "Hair masks", icon: "Wind", logo: "" },
  { id: "heal", name: "Heal", tagline: "Natural body & beard care", icon: "Leaf", logo: "" },
  { id: "ifran", name: "Ifran", tagline: "Body & beard care", icon: "Leaf", logo: "" },
  { id: "sop", name: "Sôp", tagline: "Hand & body care", icon: "Bath", logo: "" },
  { id: "johnsons", name: "Johnson's", tagline: "Baby & body care", icon: "Baby", logo: "" },
  { id: "bio-oil", name: "Bio-Oil", tagline: "Skin care oil", icon: "Bath", logo: "" },
  { id: "dermadivine", name: "Dermadivine", tagline: "Body lotions", icon: "Bath", logo: "" },
  { id: "braun", name: "Braun", tagline: "Grooming & health devices", icon: "Scissors", logo: "" },

  // Batch 2 — baby
  { id: "huggies", name: "Huggies", tagline: "Diapers & wipes", icon: "Baby", logo: "" },
  { id: "philips-avent", name: "Philips Avent", tagline: "Baby monitors & feeding", icon: "Baby", logo: "" },
  { id: "corine-de-farme", name: "Corine de Farme", tagline: "Kids care", icon: "Baby", logo: "" },
  { id: "milton", name: "Milton", tagline: "Sterilising", icon: "Baby", logo: "" },
  { id: "beurer", name: "Beurer", tagline: "Baby & health devices", icon: "Baby", logo: "" },

  // Batch 2 — eye care, supplements & protein
  { id: "acuvue", name: "Acuvue", tagline: "Contact lenses", icon: "Eye", logo: "" },
  { id: "beworths", name: "Beworths", tagline: "Vitamins", icon: "HeartPulse", logo: "" },
  { id: "mason-natural", name: "Mason Natural", tagline: "Vitamins", icon: "HeartPulse", logo: "" },
  { id: "natures-aid", name: "Natures Aid", tagline: "Vitamins", icon: "HeartPulse", logo: "" },
  { id: "centrum", name: "Centrum", tagline: "Multivitamins", icon: "HeartPulse", logo: "" },
  { id: "sideral", name: "SiderAL", tagline: "Iron supplements", icon: "HeartPulse", logo: "" },
  { id: "earths-creation", name: "Earth's Creation", tagline: "Collagen supplements", icon: "HeartPulse", logo: "" },
  { id: "raw-nutrition", name: "RAW", tagline: "Sports nutrition", icon: "Dumbbell", logo: "" },
  // Batch 3
  { id: "yves-rocher", name: "Yves Rocher", tagline: "Botanical beauty", icon: "Leaf", logo: "" },
  { id: "garden-of-life", name: "Garden of Life", tagline: "Organic supplements", icon: "HeartPulse", logo: "" },
  { id: "helab", name: "Helab", tagline: "Supplements", icon: "HeartPulse", logo: "" },
  { id: "waterpik", name: "Waterpik", tagline: "Oral care devices", icon: "HeartPulse", logo: "" },
  { id: "bic", name: "BIC", tagline: "Shaving", icon: "Scissors", logo: "" },
  { id: "babyliss", name: "BaByliss", tagline: "Grooming devices", icon: "Scissors", logo: "" },
  { id: "loreal-men", name: "L'Oréal Men Expert", tagline: "Men's skin & beard care", icon: "Scissors", logo: "" },
  { id: "premier-protein", name: "Premier Protein", tagline: "Protein bars & shakes", icon: "Dumbbell", logo: "" },
  { id: "optimum-nutrition", name: "Optimum Nutrition", tagline: "Sports nutrition", icon: "Dumbbell", logo: "" },
  { id: "bluebonnet", name: "Bluebonnet", tagline: "Sports nutrition", icon: "Dumbbell", logo: "" },
  { id: "muscle-milk", name: "Muscle Milk", tagline: "Protein powders", icon: "Dumbbell", logo: "" },
  { id: "musclesport", name: "Musclesport", tagline: "Sports nutrition", icon: "Dumbbell", logo: "" },
  { id: "dymatize", name: "Dymatize", tagline: "Sports nutrition", icon: "Dumbbell", logo: "" },
  { id: "forte-pharma", name: "Forté Pharma", tagline: "Slimming & wellness", icon: "Dumbbell", logo: "" },
  // Offers batch
  { id: "gala-lab", name: "Gala Lab", tagline: "Hair care", icon: "Wind", logo: "" },
  { id: "gamarde", name: "Gamarde", tagline: "Organic hair & skin care", icon: "Leaf", logo: "" },
  { id: "novus", name: "Novus", tagline: "Skin care patches", icon: "Sparkles", logo: "" },
  { id: "dermedic", name: "Dermedic", tagline: "Dermocosmetics & sun care", icon: "Sparkles", logo: "" },
  { id: "lakme", name: "Lakmé", tagline: "Professional hair care", icon: "Wind", logo: "" },
];
