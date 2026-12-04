import { products } from "../data/products.js";
import { typoDistance } from "../services/api.js";

// ============================================================
// READ A PRESCRIPTION PHOTO → FIND OUR MEDICINES
//
// 1. Tesseract.js (free, runs inside the browser — the photo never
//    leaves the customer's computer) turns the photo into text.
// 2. That text is full of reading mistakes with handwriting, so we
//    don't trust it word for word: we look for words that LOOK LIKE
//    the names of the medicines we sell ("Glucophaje" → Glucophage),
//    and also the generic names doctors write ("metformin").
// 3. The customer checks the list before anything goes in the cart.
// ============================================================

// The medicines we look for (everything in the Medicine category)
const MEDICINES = products.filter((p) => p.categoryId === "medicine");

// Generic names doctors often write → the brand names we sell
const GENERIC_NAMES = {
  paracetamol: ["panadol", "adol", "tylenol"],
  acetaminophen: ["panadol", "tylenol"],
  ibuprofen: ["advil", "brufen", "ibugesic"],
  diclofenac: ["voltaren", "cataflam"],
  metformin: ["metformin", "glucophage"],
  glimepiride: ["amaryl"],
  glibenclamide: ["euglucon"],
  escitalopram: ["citoxal"],
  alprazolam: ["xanax"],
  amitriptyline: ["tryptizol"],
  diltiazem: ["adizem"],
  sulpiride: ["dogmatil"],
  meloxicam: ["mobic"],
  celecoxib: ["celebrex"],
  bisoprolol: ["concor"],
  tramadol: ["tramal"],
  pirfenidone: ["esbriet"],
  rosuvastatin: ["crestor"],
  isotretinoin: ["roaccutane"],
  fluconazole: ["diflucan"],
  tobramycin: ["tobrex"],
  loteprednol: ["lotemax"],
  rifamycin: ["otofa"],
  hyoscine: ["buscopan"],
  ambroxol: ["mucosolvan"],
  aspirin: ["aspirin"],
  diphenhydramine: ["benadryl"],
  simethicone: ["disflatyl"],
};

// Words that are not medicine names (they appear in many names)
const NOT_NAMES = new Set(["childrens", "children", "equate", "chemists", "optimal", "digital", "braun"]);

const plain = (text) =>
  String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const lettersOnly = (word) => word.replace(/[^a-z]/g, "");

// How many reading mistakes we forgive, depending on the word length
const allowedMistakes = (length) => (length <= 4 ? 0 : length <= 6 ? 1 : length <= 9 ? 2 : 3);

// The main name of a medicine = its first real word ("Glucophage 500mg…" → "glucophage")
function mainName(product) {
  const words = plain(product.name).split(/[\s—\-/(),]+/).map(lettersOnly).filter((w) => w.length >= 4);
  return words.find((w) => !NOT_NAMES.has(w)) || null;
}

// keyword → medicines with that main name
const BY_NAME = new Map();
for (const p of MEDICINES) {
  const key = mainName(p);
  if (!key) continue;
  if (!BY_NAME.has(key)) BY_NAME.set(key, []);
  BY_NAME.get(key).push(p);
}

// Is a word we read close enough to a name we know?
function looksLike(read, known) {
  if (Math.abs(read.length - known.length) > 3) return false;
  const close = (a, b) => {
    const mistakes = typoDistance(a, b);
    return mistakes <= allowedMistakes(b.length) && (mistakes === 0 || a[0] === b[0] || mistakes < 2);
  };
  return close(read, known) || close(sameShape(read), sameShape(known));
}

// Letters that look alike in joined-up handwriting count as the same:
// a/o, u/i, w/v ("rosuwostotun" → rosuvastatin)
const sameShape = (word) => word.replace(/a/g, "o").replace(/u/g, "i").replace(/w/g, "v");

/**
 * Finds our medicines in the text read from a prescription.
 * Returns [{ read, product, alternatives }]:
 *   read          the word as we read it (to show the customer)
 *   product       the best match (same dose as written if possible)
 *   alternatives  other forms/doses of the same medicine
 */
export function findMedicines(text) {
  const found = new Map(); // main name → { read, numbers }

  // one line of the prescription at a time, so the dose written on the
  // same line goes with the medicine ("Citoxal 10mg" → Citoxal 10mg)
  for (const line of plain(text).split(/\n+/)) {
    // reading mistakes inside numbers: "5OO mg" → "500 mg" (only in words made of digits)
    const clean = line.replace(/\b[\do]*\d[\do]*(?=mg|g|ml|\b)/g, (n) => n.replace(/o/g, "0"));
    const words = clean.split(/[^a-z0-9]+/).filter(Boolean);
    const readWords = [...new Set(words.map(lettersOnly).filter((w) => w.length >= 4))];
    const numbers = new Set(clean.match(/\d+(?:[.,]\d+)?/g)?.map((n) => n.replace(",", ".")) || []);
    // "1g" is written on prescriptions for 1000 mg
    for (const [, grams] of clean.matchAll(/(\d+(?:\.\d+)?)\s*g\b/g)) numbers.add(String(Number(grams) * 1000));
    // a handwritten "g" is often read as "9": "19" may be "1g" (1000 mg)
    for (const [, grams] of clean.matchAll(/\b(\d)9\b/g)) numbers.add(String(Number(grams) * 1000));

    for (const read of readWords) {
      // 1) a brand name we sell
      for (const name of BY_NAME.keys()) {
        if (!found.has(name) && looksLike(read, name)) found.set(name, { read, numbers });
      }
      // 2) a generic name → its brands
      for (const [generic, brands] of Object.entries(GENERIC_NAMES)) {
        if (!looksLike(read, generic)) continue;
        if (brands.some((brand) => found.has(brand))) continue; // already found by its own name
        const brand = brands.find((b) => BY_NAME.has(b));
        if (brand) found.set(brand, { read, numbers }); // one brand per generic name is enough
      }
    }
  }

  // For each medicine found, prefer the form whose dose was written,
  // that is in stock, and that is not the children's version
  const score = (p, numbers) => {
    const doses = plain(p.name).match(/\d+(?:\.\d+)?/g) || [];
    const forChildren = /child|kids|baby|infant/i.test(p.name);
    return (doses.some((d) => numbers.has(d)) ? 10 : 0) + (p.inStock ? 2 : 0) + (p.bestSellerRank ? 1 : 0) - (forChildren ? 3 : 0);
  };

  return [...found.entries()].map(([name, { read, numbers }]) => {
    const options = [...BY_NAME.get(name)].sort((a, b) => score(b, numbers) - score(a, numbers));
    return { read, product: options[0], alternatives: options };
  });
}

/**
 * Turns a prescription photo into text (Tesseract.js).
 * onProgress(0..1) is called while reading.
 * The reader (about 4 MB) is only downloaded the first time it's needed.
 */
export async function readPrescriptionPhoto(file, onProgress = () => {}) {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng", 1, {
    logger: (m) => {
      if (m.status === "recognizing text") onProgress(m.progress);
    },
  });
  try {
    const image = await prepareImage(file);
    const { data } = await worker.recognize(image);
    return data.text || "";
  } finally {
    await worker.terminate();
  }
}

// Makes the photo easier to read: big enough, grey, more contrast
async function prepareImage(file) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(2.5, Math.max(1, 2000 / Math.max(bitmap.width, bitmap.height)));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    ctx.filter = "grayscale(1) contrast(1.6)";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas;
  } catch {
    return file; // if the browser can't prepare it, read the photo as it is
  }
}

export const isPhoto = (file) => Boolean(file?.type?.startsWith("image/"));
