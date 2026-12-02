# Salhodia — Online Pharmacy Website

A real, working pharmacy website built with React + Vite.
It follows the same layout as the original prototype, now with a pharmacy (green) theme
and working features. There is **no database yet** — but it is built so one can be added later
without rewriting the site.

The original prototype files are kept in `_original_prototype/`.

## Run it

```bash
npm install      # only the first time
npm run dev      # then open http://localhost:5173
```

Make the final website files (to upload to a host like Netlify / Vercel / any web server):

```bash
npm run build    # creates the "dist" folder — upload that folder
```

## What works

- Search (by product, brand or category) — results appear as you type
- ☰ menu, Medicine / Lab Tests / Offers, brand cards and footer links all show the right products
- Big banner slides by itself, plus swipe, arrows and dots
- Add to cart, change quantity, remove — the cart is remembered after refresh
- Out-of-stock items: "Notify me" asks for an email and adds the item to the "Notify Me" list (bell icon); it shows "Back in stock!" when it returns (emails are sent once the database/server exists)
- USD / LBP prices (exchange rate set in `src/data/site.js`)
- "Ordonnance" button to attach a prescription. Products marked **Rx** need one before checkout
- Checkout form (name, phone, address, cash/card on delivery) → order number

## Where to change things (your "database" for now)

| What you want to change              | File                       |
| ------------------------------------ | -------------------------- |
| Shop name, phone, email, LBP rate    | `src/data/site.js`         |
| Categories (menu)                    | `src/data/categories.js`   |
| Products, prices, stock, discounts   | `src/data/products.js`     |
| Brands                               | `src/data/brands.js`       |
| Banner slides and customer reviews   | `src/data/content.js`      |
| Colours                              | top of `src/styles.css`    |

**Photos:** put an image in the `public/` folder (e.g. `public/products/hp-1.jpg`) and write
`image: "/products/hp-1.jpg"` on that product. Without a photo, a coloured icon is shown.

## Database (PostgreSQL) — in progress

The `salhodia` PostgreSQL database exists on this computer, with 10 tables (classes).
See [database/CLASS_DIAGRAM.md](database/CLASS_DIAGRAM.md) for the class diagram, or open
`database/class_diagram.html` in a browser.

To rebuild it (e.g. after changing the data files):

```powershell
node database/make_insert_data.mjs
powershell -ExecutionPolicy Bypass -File database/setup_database.ps1
```

The login is in `database/.env` — keep it private.

**Not done yet:** the website still reads `src/data/` — it is not connected to the database.
That needs a small server (API); then only `src/services/api.js` changes.

Until then: orders are saved in the visitor's browser only (so you will not receive them yet),
and Sign in / Register shows a "coming soon" message, because passwords must never be stored
in a browser.
