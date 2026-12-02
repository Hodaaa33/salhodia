// ============================================================
// PRODUCT DESCRIPTIONS — the text on each product's own page.
//
// Every product gets a description from its medicine group or its
// category (below). To write a special text for ONE product, add
// `description: "..."` to that product in products.js — it is used
// instead.
// ============================================================

// Medicine groups
const BY_GROUP = {
  "pain-fever":
    "A pain reliever for everyday aches such as headache, toothache, back and muscle pain or period pain. Many products in this group also help bring down a fever.",
  "cold-flu":
    "Helps relieve the symptoms of colds, flu and allergies — such as a blocked or runny nose, sneezing, a sore throat or a cough, depending on the product.",
  digestive:
    "Supports digestive comfort. Depending on the product, it helps with heartburn, indigestion, bloating, stomach cramps, diarrhoea or rehydration.",
  diabetes: "A prescription medicine used to help control blood sugar in people with diabetes.",
  heart:
    "Used to support heart and blood-vessel health — for example to help manage blood pressure, cholesterol or blood flow, depending on the product.",
  "mental-health": "A prescription medicine used to treat mental-health conditions such as anxiety or depression.",
  "eye-ear":
    "Care for the eyes or ears: drops, gels or lenses for comfort, dryness, clear vision or infections, depending on the product.",
  antibiotics:
    "A prescription medicine used to treat bacterial or fungal infections. Always finish the full course your doctor prescribes.",
  "skin-treatment": "A treatment for skin problems such as acne or fungal skin infections.",
  respiratory: "Helps with breathing and chest problems, for example by loosening mucus or supporting lung health.",
  "first-aid": "First-aid and home-health essentials to treat small wounds or check your health at home.",
};

// Categories (for everything that is not a medicine)
const BY_CATEGORY = {
  "lab-tests":
    "A laboratory test with sample collection at home. A nurse comes to you at a time that suits you, and the results are sent to you online.",
  healthcare: "A daily health and wellness essential to support your body and your routine.",
  "skin-care":
    "Dermatological skin care chosen by our pharmacists to cleanse, protect and care for your skin. Suitable for daily use.",
  "hair-care": "Hair and scalp care to clean, repair and protect your hair.",
  "body-care": "Gentle body care to clean, moisturise and protect your skin from head to toe.",
  "baby-care": "Specially made for babies and young children, with gentle care in mind.",
  "mens-care": "Grooming and care made for men.",
  "protein-supplements": "Sports nutrition to support your training, energy and recovery.",
};

// Extra advice shown under the description
const MEDICINE_ADVICE =
  "Read the leaflet before use and follow the dose on the pack. Ask our pharmacist if you are pregnant, breastfeeding, taking other medicines or have a medical condition.";
const PRESCRIPTION_NOTE =
  "Prescription medicine: upload your doctor's prescription (ordonnance) before adding it to your cart. Our pharmacist checks it before delivery.";
const BUNDLE_NOTE = "Special offer bundle — while stocks last.";

/**
 * The description paragraphs for one product.
 * Returns { text, notes: [] }
 */
export function describeProduct(product) {
  const text =
    product.description ||
    BY_GROUP[product.subcategoryId] ||
    BY_CATEGORY[product.categoryId] ||
    "A quality product selected by our pharmacists.";

  const notes = [];
  if (/free|gift|get 1/i.test(product.name)) notes.push(BUNDLE_NOTE);
  if (product.requiresPrescription) notes.push(PRESCRIPTION_NOTE);
  if (product.categoryId === "medicine") notes.push(MEDICINE_ADVICE);

  return { text, notes };
}
