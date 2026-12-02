# Salhodia — 5 Interface Rules

Every new page, button or feature on this website must follow these 5 rules.
Use the checklist under each rule before calling something "done".

---

## 1. Prioritize clarity
*Plain labels, clear visual hierarchy, readable contrast — users see what to do right away.*

- [ ] Labels are plain words a customer understands (e.g. **"Prescription"**, not "Rx").
- [ ] One main action per area, in the solid green button (`.btn-primary`); secondary actions are outlined or text links.
- [ ] Text has good contrast (dark green `#063d33` / `#0f2a24` on white or light backgrounds).
- [ ] Empty screens explain what to do next (e.g. empty cart → **"Start shopping"** button).

**Already in the site:** purchase limits said plainly ("Limit: 2 packs per order" / "No purchase limit") on the product page, cards and cart · the "Prescription" badge with an explanation on hover · empty cart with "Start shopping" · empty Notify Me list explains how it works · "No products found" + "Did you mean …?".

## 2. Keep it consistent
*Reuse layouts, colours, icons and wording so patterns feel familiar.*

- [ ] Colours only from the variables at the top of `src/styles.css` (green theme, red only for discounts/Offers).
- [ ] Reuse existing pieces: `ProductCard`, `Carousel`, `Price`, `.btn-primary`, `.btn-small`, `.need-popup` drop-down style.
- [ ] Same words for the same thing everywhere ("Add to cart", "Prescription needed", "Notify Me", "See all").
- [ ] Every window/drop-down closes the same 3 ways: **✕ button, click outside, Esc key** (`src/utils/useEscape.js`).

**Already in the site:** one product card everywhere · Shop by need / Sort by / ☰ menu share the same drop-down look · all windows close the same way.

## 3. Give immediate feedback
*Clear responses — button states, progress, confirmation messages — after every action.*

- [ ] Every click changes something visible within a moment (button state, message, count).
- [ ] Buttons that wait say so ("Placing your order…", "Saving…", "Please wait…") and can't be clicked twice.
- [ ] Success and changes show a short message at the bottom (`showToast(message, action)`).

**Already in the site:** "Add to cart" turns into **"✓ Added"** (shown before "Limit reached") · a clear message when a purchase limit stops an add · cart number pops · message with **"View cart"** · busy buttons show progress · order number after checkout · search predictions while typing.

## 4. Support user control
*Undo, cancel easily, navigate freely — never feel trapped.*

- [ ] Anything removed can be brought back: `showToast("Removed …", { label: "Undo", onClick })`.
- [ ] Every window has a way out (✕, Esc, click outside, "Back").
- [ ] Every page can be reached and left with normal links; the browser's Back button works.
- [ ] Breadcrumbs ("Home › Brands › Avène") are clickable.

**Already in the site:** **Back returns to exactly where you were** — same filters, group, sort and scroll position (`src/utils/historyState.js`, use `useHistoryState` for any new page choice) · **Undo** after removing from cart / Notify Me / prescription · Esc closes every window · "Back" in checkout · "Clear all" filters · clickable breadcrumbs · banner pauses under the mouse.

## 5. Reduce cognitive load
*Simple screens, related items grouped, sensible defaults — nothing to memorize.*

- [ ] Show a short, useful selection first; link to the full list ("See all 75 →").
- [ ] Group related things (filters together, medicine groups in "Shop by need").
- [ ] Fill in what we already know (checkout remembers name, phone, address from the last order).
- [ ] Don't ask for the same thing twice; pick sensible defaults (USD, "Featured" sort, free delivery shown clearly).

**Already in the site:** home Medicine row shows the **20 best-sellers** · Medicine page opens on Best Sellers · checkout pre-filled from the last order · filters grouped in one box · search forgives typos, accents and word order.
