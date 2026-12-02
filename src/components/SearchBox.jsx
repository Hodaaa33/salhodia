import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, FileUp, Search } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { getSuggestions } from "../services/api.js";
import { navigate } from "../utils/router.js";
import Price from "./Price.jsx";
import ProductImage from "./ProductImage.jsx";

// ============================================================
// The search box + its PREDICTIONS (the list that opens while typing):
//   • "Did you mean panadol?" when a word is misspelled
//   • matching brands and categories (open their page)
//   • up to 6 matching products with photo and price
//   • "See all results"
// Keyboard: ↑ ↓ to move, Enter to choose, Esc to close.
// ============================================================

// Puts the letters the customer typed in bold: "pana" → <b>Pana</b>dol
function Highlight({ text, query }) {
  const plain = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const source = plain(text);
  const marks = new Array(text.length).fill(false);
  for (const word of plain(query).split(/\s+/).filter((w) => w.length >= 2)) {
    let at = source.indexOf(word);
    while (at !== -1) {
      for (let i = at; i < at + word.length; i++) marks[i] = true;
      at = source.indexOf(word, at + word.length);
    }
  }
  const parts = [];
  let i = 0;
  while (i < text.length) {
    let j = i;
    while (j < text.length && marks[j] === marks[i]) j++;
    parts.push(marks[i] ? <b key={i}>{text.slice(i, j)}</b> : text.slice(i, j));
    i = j;
  }
  return <>{parts}</>;
}

export default function SearchBox({ query, onSearch }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1); // which line is highlighted by the keyboard
  const [data, setData] = useState(null);
  const boxRef = useRef(null);
  const { prescription, pickPrescription, setRxPanelOpen } = useStore();

  // Ask for predictions a moment after the customer stops typing
  useEffect(() => {
    let stillHere = true;
    const timer = setTimeout(() => {
      getSuggestions(query).then((result) => {
        if (stillHere) {
          setData(result);
          setActive(-1);
        }
      });
    }, 120);
    return () => {
      stillHere = false;
      clearTimeout(timer);
    };
  }, [query]);

  // Close when clicking anywhere else
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  // Every line of the list, in order (so the keyboard can move through them)
  const items = [];
  if (data && query.trim().length >= 2) {
    if (data.didYouMean) items.push({ kind: "fix", text: data.didYouMean });
    data.brands.forEach((b) => items.push({ kind: "brand", brand: b }));
    data.categories.forEach((c) => items.push({ kind: "category", category: c }));
    data.products.forEach((p) => items.push({ kind: "product", product: p }));
    if (data.total > 0) items.push({ kind: "all" });
  }
  const showList = open && query.trim().length >= 2;

  const choose = (item) => {
    setOpen(false);
    if (!item || item.kind === "all") return onSearch(query, true);
    if (item.kind === "fix") return onSearch(item.text, true);
    if (item.kind === "product") {
      // a product in the predictions opens its own page
      navigate(`#/product/${item.product.id}`);
      return onSearch("", false);
    }
    if (item.kind === "brand") {
      navigate(`#/brand/${item.brand.id}`);
      return onSearch("", false);
    }
    if (item.kind === "category") {
      navigate(`#/category/${item.category.id}`);
      return onSearch("", false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter" && showList && active >= 0) {
      e.preventDefault();
      choose(items[active]);
    }
  };

  // Keeps track of each line's position in "items" while drawing
  let n = -1;
  const line = () => {
    n += 1;
    const index = n;
    return {
      className: `suggest-line ${index === active ? "active" : ""}`,
      onMouseEnter: () => setActive(index),
      onMouseDown: (e) => e.preventDefault(), // keep the cursor in the box
      onClick: () => choose(items[index]),
      role: "option",
      "aria-selected": index === active,
    };
  };

  const brandsShown = data?.brands || [];
  const categoriesShown = data?.categories || [];
  const productsShown = data?.products || [];

  return (
    <div className="search-wrap" ref={boxRef}>
      <form
        className="search-pill"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          setOpen(false);
          onSearch(query, true);
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(e) => {
            onSearch(e.target.value, false);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search by product, brand or category"
          aria-label="Search by product"
          aria-expanded={showList}
          aria-controls="search-suggestions"
          autoComplete="off"
        />
        {/* Search by prescription: upload the ordonnance, then the panel
            with the medicines that need a prescription opens */}
        <button
          type="button"
          className={`rx-search-btn ${prescription ? "has-rx" : ""}`}
          aria-label={prescription ? "My prescription" : "Search by prescription"}
          data-tip={prescription ? "My prescription" : "Search by prescription"}
          onClick={() => (prescription ? setRxPanelOpen(true) : pickPrescription(() => setRxPanelOpen(true)))}
        >
          <FileUp size={18} />
          {prescription && (
            <span className="rx-search-dot" aria-hidden="true">
              <Check size={10} strokeWidth={3} />
            </span>
          )}
        </button>
        {/* Icon only — the name appears when the mouse is over it (data-tip) */}
        <button type="submit" aria-label="Search" data-tip="Search">
          <Search size={18} />
        </button>
      </form>

      {showList && (
        <div className="suggest-box" id="search-suggestions" role="listbox">
          {data?.didYouMean && (
            <div {...line()}>
              <span className="suggest-fix">
                Did you mean <b>{data.didYouMean}</b>?
              </span>
            </div>
          )}

          {(brandsShown.length > 0 || categoriesShown.length > 0) && (
            <div className="suggest-group">
              <span className="suggest-title">Brands & categories</span>
              {brandsShown.map((b) => (
                <div key={b.id} {...line()}>
                  <span className="suggest-text">
                    <Highlight text={b.name} query={query} />
                  </span>
                  <span className="suggest-tag">Brand</span>
                  <ChevronRight size={16} className="suggest-arrow" />
                </div>
              ))}
              {categoriesShown.map((c) => (
                <div key={c.id} {...line()}>
                  <span className="suggest-text">
                    <Highlight text={c.name} query={query} />
                  </span>
                  <span className="suggest-tag">Category</span>
                  <ChevronRight size={16} className="suggest-arrow" />
                </div>
              ))}
            </div>
          )}

          {productsShown.length > 0 && (
            <div className="suggest-group">
              <span className="suggest-title">Products</span>
              {productsShown.map((p) => (
                <div key={p.id} {...line()}>
                  <ProductImage product={p} className="suggest-img" />
                  <span className="suggest-text">
                    <Highlight text={p.name} query={data.didYouMean || query} />
                  </span>
                  <Price usd={p.priceUsd} className="suggest-price" />
                </div>
              ))}
            </div>
          )}

          {data && data.total > 0 && (
            <div {...line()}>
              <span className="suggest-all">
                See all {data.total} results for “{data.didYouMean || query.trim()}”
              </span>
              <ChevronRight size={16} className="suggest-arrow" />
            </div>
          )}

          {data && data.total === 0 && brandsShown.length === 0 && categoriesShown.length === 0 && (
            <div className="suggest-empty">No products found. Try another word.</div>
          )}
        </div>
      )}
    </div>
  );
}
