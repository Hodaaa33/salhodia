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
const NOT_NAMES = new Set(["childrens", "children", "equate", "chemists", "optimal", "digital", "braun", "dose", "oral"]);

const plain = (text) =>
  String(text || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const lettersOnly = (word) => word.replace(/[^a-z]/g, "");

// How many reading mistakes we forgive, depending on the word length
const allowedMistakes = (length) => (length <= 4 ? 0 : length <= 6 ? 1 : length <= 9 ? 2 : 3);

// The main name of a medicine = its first real word ("Glucophage 500mg…" → "glucophage")
const nameWords = (product) =>
  plain(product.name).split(/[\s—\-/(),&]+/).map(lettersOnly).filter((w) => w.length >= 4);
const mainName = (product) => nameWords(product).find((w) => !NOT_NAMES.has(w)) || null;

// keyword → medicines with that main name
const BY_NAME = new Map();
for (const p of MEDICINES) {
  const key = mainName(p);
  if (!key) continue;
  if (!BY_NAME.has(key)) BY_NAME.set(key, []);
  BY_NAME.get(key).push(p);
}

// Letters that look alike in joined-up handwriting count as the same:
// a/o, u/i, w/v ("rosuwostotun" → rosuvastatin)
const sameShape = (word) => word.replace(/a/g, "o").replace(/u/g, "i").replace(/w/g, "v");

// Ordinary words written on prescriptions — never a medicine name
const COMMON_WORDS = new Set(
  ("after before with food tablet tablets capsule capsules daily night morning evening times once twice " +
    "three days weeks month take when needed pain doctor patient name date signature clinic hospital " +
    "phone address years drops spray cream syrup sachet").split(" ")
);

// An ordinary word, even with one letter misread ("himes" = "times")
const isCommonWord = (w) =>
  COMMON_WORDS.has(w) || (w.length >= 5 && [...COMMON_WORDS].some((c) => c.length >= 5 && typoDistance(w, c) <= 1));

// Is a word we read close enough to a name we know?
function looksLike(read, known) {
  if (Math.abs(read.length - known.length) > 3) return false;
  const close = (a, b) => {
    const mistakes = typoDistance(a, b);
    return mistakes <= allowedMistakes(b.length) && (mistakes < 2 || a[0] === b[0] || b.length >= 7);
  };
  if (close(read, known) || close(sameShape(read), sameShape(known))) return true;
  // the start of a long word is usually read best: "creshne" → crestor
  return (
    known.length >= 7 &&
    read[0] === known[0] &&
    read.length >= known.length - 1 &&
    read.length <= known.length + 2 &&
    typoDistance(read.slice(0, 4), known.slice(0, 4)) <= 1 &&
    typoDistance(read, known) <= allowedMistakes(known.length) + 1
  );
}

/**
 * Finds our medicines in the text read from a prescription.
 * Returns [{ read, product, alternatives }]:
 *   read          the word as we read it (to show the customer)
 *   product       the best match (same dose as written if possible)
 *   alternatives  other forms/doses of the same medicine
 */
export function findMedicines(text) {
  const found = new Map(); // main name → { read, numbers, lineWords }

  // one line of the prescription at a time, so the dose written on the
  // same line goes with the medicine ("Citoxal 10mg" → Citoxal 10mg)
  for (const rawLine of String(text || "").split(/\n+/)) {
    // a handwritten "l" at the end of a word is often read as ")" "|" "!" or "]": "Ara da)" → "ara dal"
    const line = plain(rawLine.replace(/(?<=[a-z])[)|!\]]/gi, "l"));
    // reading mistakes inside numbers: "5OO mg" → "500 mg" (only in words made of digits)
    const clean = line.replace(/\b[\do]*\d[\do]*(?=mg|g|ml|\b)/g, (n) => n.replace(/o/g, "0"));
    const parts = clean.split(/[^a-z0-9]+/).map(lettersOnly).filter(Boolean);
    const lineWords = [...new Set(parts.filter((w) => w.length >= 4 && !isCommonWord(w)))];
    // a name read as two pieces: "ara dol" → "aradol" (→ Panadol)
    const joined = parts
      .slice(1)
      .map((w, i) => (parts[i].length >= 3 && w.length >= 3 ? parts[i] + w : ""))
      .filter((w) => w.length >= 6);
    const readWords = [...new Set([...lineWords, ...joined])];

    const numbers = new Set(clean.match(/\d+(?:[.,]\d+)?/g)?.map((n) => n.replace(",", ".")) || []);
    // "1g" is written on prescriptions for 1000 mg
    for (const [, grams] of clean.matchAll(/(\d+(?:\.\d+)?)\s*g\b/g)) numbers.add(String(Number(grams) * 1000));
    // a handwritten "g" is often read as "9": "19" may be "1g" (1000 mg)
    for (const [, grams] of clean.matchAll(/\b(\d)9\b/g)) numbers.add(String(Number(grams) * 1000));

    for (const read of readWords) {
      // 1) a brand name we sell
      for (const name of BY_NAME.keys()) {
        if (!found.has(name) && looksLike(read, name)) found.set(name, { read, numbers, lineWords });
      }
      // 2) a generic name → its brands
      for (const [generic, brands] of Object.entries(GENERIC_NAMES)) {
        if (!looksLike(read, generic)) continue;
        if (brands.some((brand) => found.has(brand))) continue; // already found by its own name
        const brand = brands.find((b) => BY_NAME.has(b));
        if (brand) found.set(brand, { read, numbers, lineWords }); // one brand per generic name is enough
      }
    }
  }

  // For each medicine found, prefer the form whose dose or other words
  // were written ("Aspirin Cardio"), that is in stock, and not for children
  const score = (p, numbers, lineWords) => {
    const doses = plain(p.name).match(/\d+(?:\.\d+)?/g) || [];
    const otherWords = nameWords(p).filter((w) => w !== mainName(p));
    const wordsWritten = otherWords.filter((w) => lineWords.some((r) => looksLike(r, w))).length;
    const forChildren = /child|kids|baby|infant/i.test(p.name);
    // "Aspirin Cardio" (name first) before a shop's own brand like "Equate … Aspirin"
    const nameFirst = plain(p.name).startsWith(mainName(p));
    return (
      (doses.some((d) => numbers.has(d)) ? 10 : 0) +
      wordsWritten * 4 +
      (p.inStock ? 2 : 0) +
      (p.bestSellerRank ? 1 : 0) +
      (nameFirst ? 1 : 0) -
      (forChildren ? 3 : 0)
    );
  };

  return [...found.entries()].map(([name, { read, numbers, lineWords }]) => {
    const options = [...BY_NAME.get(name)].sort((a, b) => score(b, numbers, lineWords) - score(a, numbers, lineWords));
    return { read, product: options[0], alternatives: options };
  });
}

/**
 * Turns a prescription photo into text (Tesseract.js).
 * Handwriting on notebook paper is hard, so the photo is read 4 ways
 * and everything that was read is combined:
 *   1. the photo in grey          (good for clear, printed writing)
 *   2. cleaned: only the pen ink  (notebook lines, margin, desk removed)
 *   3. cleaned with thicker ink   (thin pens, strokes broken by lines)
 *   4. same, read word by word    (scattered writing)
 * onProgress(0..1) is called while reading.
 * The reader (about 4 MB) is only downloaded the first time it's needed.
 */
export async function readPrescriptionPhoto(file, onProgress = () => {}) {
  const { createWorker } = await import("tesseract.js");
  let pass = 0;
  const PASSES = 4;
  const worker = await createWorker("eng", 1, {
    logger: (m) => {
      if (m.status === "recognizing text") onProgress((pass + m.progress) / PASSES);
    },
  });
  try {
    const bitmap = await createImageBitmap(file);
    const grey = drawScaled(bitmap, "grayscale(1) contrast(1.6)");
    const ink = keepInkOnly(drawScaled(bitmap), 25);
    const thickInk = thicken(keepInkOnly(drawScaled(bitmap), 18));
    const jobs = [
      [grey, "3"],
      [ink, "3"],
      [thickInk, "3"],
      [thickInk, "11"],
    ];
    const texts = [];
    for (const [image, pageMode] of jobs) {
      await worker.setParameters({ tessedit_pageseg_mode: pageMode });
      const { data } = await worker.recognize(image);
      texts.push(data.text || "");
      pass += 1;
    }
    return texts.join("\n");
  } finally {
    await worker.terminate();
  }
}

// The photo, big enough to read (about 2000 px), optionally filtered
function drawScaled(bitmap, filter = "none") {
  const scale = Math.min(2.5, Math.max(1, 2000 / Math.max(bitmap.width, bitmap.height)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.filter = filter;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/**
 * Keeps only the pen ink, as black on white:
 *  - a pixel is ink if it is clearly darker than the paper around it
 *    (works with shadows and uneven light)
 *  - coloured pixels (the red margin line) count as paper
 *  - long straight horizontal lines (the notebook lines) are erased
 * strength = how much darker than its surroundings ink must be.
 */
function keepInkOnly(canvas, strength) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext("2d");
  const px = ctx.getImageData(0, 0, W, H);
  const d = px.data;

  const grey = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    const colourful = Math.max(r, g, b) - Math.min(r, g, b) > 40;
    grey[i] = colourful ? 255 : 0.3 * r + 0.59 * g + 0.11 * b;
  }

  // sums of areas, to get the average brightness around each pixel quickly
  const S = new Float64Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) {
    let row = 0;
    for (let x = 0; x < W; x++) {
      row += grey[y * W + x];
      S[(y + 1) * (W + 1) + x + 1] = S[y * (W + 1) + x + 1] + row;
    }
  }
  const radius = Math.round(W / 40);
  const ink = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const y0 = Math.max(0, y - radius), y1 = Math.min(H, y + radius + 1);
    for (let x = 0; x < W; x++) {
      const x0 = Math.max(0, x - radius), x1 = Math.min(W, x + radius + 1);
      const sum = S[y1 * (W + 1) + x1] - S[y0 * (W + 1) + x1] - S[y1 * (W + 1) + x0] + S[y0 * (W + 1) + x0];
      ink[y * W + x] = grey[y * W + x] < sum / ((x1 - x0) * (y1 - y0)) - strength ? 1 : 0;
    }
  }

  // erase long horizontal lines: where a thin band is almost fully inked
  // over a long stretch, it's a notebook line, not handwriting
  const span = Math.round(W / 16);
  const keep = ink.slice();
  const band = new Uint8Array(W);
  for (let y = 2; y < H - 2; y++) {
    for (let x = 0; x < W; x++) {
      band[x] = ink[(y - 2) * W + x] | ink[(y - 1) * W + x] | ink[y * W + x] | ink[(y + 1) * W + x] | ink[(y + 2) * W + x];
    }
    let count = 0;
    for (let x = 0; x < W; x++) {
      count += band[x];
      if (x >= span) count -= band[x - span];
      if (x >= span - 1 && count >= 0.85 * span) {
        for (let k = x - span + 1; k <= x; k++) keep[y * W + k] = 0;
      }
    }
  }

  for (let i = 0; i < W * H; i++) {
    const v = keep[i] ? 0 : 255;
    d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v;
    d[i * 4 + 3] = 255;
  }
  ctx.putImageData(px, 0, 0);
  return canvas;
}

// Makes thin pen strokes one pixel thicker on each side
function thicken(canvas) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext("2d");
  const px = ctx.getImageData(0, 0, W, H);
  const d = px.data;
  const ink = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) ink[i] = d[i * 4] < 128 ? 1 : 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      let on = 0;
      for (let dy = -1; dy <= 1 && !on; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy, xx = x + dx;
          if (yy >= 0 && yy < H && xx >= 0 && xx < W && ink[yy * W + xx]) {
            on = 1;
            break;
          }
        }
      }
      const i = (y * W + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = on ? 0 : 255;
    }
  }
  ctx.putImageData(px, 0, 0);
  return canvas;
}

export const isPhoto = (file) => Boolean(file?.type?.startsWith("image/"));
