import React, { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Percent, SlidersHorizontal } from "lucide-react";
import { getProducts } from "../services/api.js";
import { useData } from "../utils/useData.js";
import { useStore } from "../context/StoreContext.jsx";
// filters & choices are remembered per page, so "Back" returns to them
import { useHistoryState } from "../utils/historyState.js";
import { categories, shopCategories } from "../data/categories.js";
import { brands } from "../data/brands.js";
import { subcategories } from "../data/subcategories.js";
import { site } from "../data/site.js";
import { formatPrice } from "../utils/format.js";
import Icon from "../components/Icon.jsx";
import ProductCard from "../components/ProductCard.jsx";
import PriceSlider from "../components/PriceSlider.jsx";
import NeedMenu from "../components/NeedMenu.jsx";
import SortMenu from "../components/SortMenu.jsx";

// ============================================================
// A full page for one category, one brand, or the offers.
//   Top:     Home › Skin Care   +  big coloured title banner
//   Left:    all categories + filters (price, on sale, no prescription,
//            brand) — sort is above the grid
//   Right:   every product, in a grid
// ============================================================

// Works out the title, text and look of the page
function pageInfo(route) {
  if (route.page === "category") {
    const cat = categories.find((c) => c.id === route.id);
    return cat && { kind: "category", title: cat.name, text: cat.description, icon: cat.icon, theme: `cat-${cat.id}` };
  }
  if (route.page === "brand") {
    const brand = brands.find((b) => b.id === route.id);
    return brand && { kind: "brand", title: brand.name, text: brand.tagline, icon: brand.icon, photo: brand.logo, theme: "" };
  }
  if (route.page === "offers") {
    return { kind: "offers", title: "Offers", text: "Every product on sale right now — prices already reduced.", icon: "Percent", theme: "offers-theme" };
  }
  return null;
}

const SORTS = {
  featured: { label: "Featured", fn: () => 0 },
  "price-asc": { label: "Price: low to high", fn: (a, b) => a.priceUsd - b.priceUsd },
  "price-desc": { label: "Price: high to low", fn: (a, b) => b.priceUsd - a.priceUsd },
  name: { label: "Name: A to Z", fn: (a, b) => a.name.localeCompare(b.name) },
};

export default function CategoryPage({ route }) {
  const { currency, toggleCurrency } = useStore();
  const info = pageInfo(route);
  const filterForApi = { type: route.page === "offers" ? "offers" : route.page, value: route.id };
  const products = useData(() => getProducts(filterForApi), [route.page, route.id]);

  // Filters the customer can switch on
  // Chosen price range in USD (null = no limit on that side)
  const [priceLow, setPriceLow] = useHistoryState("priceLow", null);
  const [priceHigh, setPriceHigh] = useHistoryState("priceHigh", null);
  // Medicine "Shop by need" choice:
  //   "top"  = nothing chosen yet → the 20 best-sellers (what you see first)
  //   "all"  = "All medicines" → every medicine
  //   an id  = one group, e.g. "diabetes"
  const [group, setGroup] = useHistoryState("group", "top");
  const [onSaleOnly, setOnSaleOnly] = useHistoryState("onSaleOnly", false);
  const [noRxOnly, setNoRxOnly] = useHistoryState("noRxOnly", false); // hide items that need an ordonnance
  const [pickedBrands, setPickedBrands] = useHistoryState("pickedBrands", []);
  const [sort, setSort] = useHistoryState("sort", "featured");
  const [filtersOpen, setFiltersOpen] = useState(false); // phones only
  // the two boxes on the left start closed: click the title (or its arrow) to open the list
  const [catsShown, setCatsShown] = useState(false);
  const [filtersShown, setFiltersShown] = useState(false);

  // Brands that actually appear on this page (for the brand filter)
  const brandsHere = useMemo(() => {
    const ids = new Set((products || []).map((p) => p.brandId).filter(Boolean));
    return brands.filter((b) => ids.has(b.id));
  }, [products]);

  // On the Medicine page, the first view shows only the 20 best-sellers
  const bestSellersOnly = route.page === "category" && route.id === "medicine" && group === "top";

  // Cheapest and most expensive product on this page (the ends of the slider)
  const priceMin = products && products.length ? Math.floor(Math.min(...products.map((p) => p.priceUsd))) : 0;
  const priceMax = products && products.length ? Math.ceil(Math.max(...products.map((p) => p.priceUsd))) : 0;
  const low = priceLow ?? priceMin;
  const high = priceHigh ?? priceMax;
  const priceNarrowed = low > priceMin || high < priceMax;

  const shown = useMemo(() => {
    if (!products) return [];
    // Medicine first view = only the 20 best-sellers, best first
    const byRank = (a, b) => a.bestSellerRank - b.bestSellerRank;
    return products
      .filter((p) =>
        bestSellersOnly ? p.bestSellerRank : group === "top" || group === "all" || p.subcategoryId === group
      )
      .filter((p) => p.priceUsd >= low && p.priceUsd <= high)
      .filter((p) => !onSaleOnly || p.oldPriceUsd)
      .filter((p) => !noRxOnly || !p.requiresPrescription)
      .filter((p) => pickedBrands.length === 0 || pickedBrands.includes(p.brandId))
      .slice()
      .sort(bestSellersOnly && sort === "featured" ? byRank : SORTS[sort].fn);
  }, [products, bestSellersOnly, group, low, high, onSaleOnly, noRxOnly, pickedBrands, sort]);

  // Does this page have any product that needs a prescription?
  const hasRxItems = (products || []).some((p) => p.requiresPrescription);

  // Price text for the slider, e.g. "$10" or "895,000 LBP"
  // ("$10.00" is shortened to "$10"; LBP amounts are left as they are)
  const money = (usd) => {
    const text = formatPrice(usd, currency, site.lbpPerUsd);
    return currency === "USD" ? text.replace(/\.00$/, "") : text;
  };

  // Groups of this category that have products (Medicine: Pain & Fever, Diabetes...)
  const groupsHere = subcategories
    .filter((g) => route.page === "category" && g.categoryId === route.id)
    .map((g) => ({ ...g, count: (products || []).filter((p) => p.subcategoryId === g.id).length }))
    .filter((g) => g.count > 0);

  const activeFilters =
    (group !== "top" ? 1 : 0) + (priceNarrowed ? 1 : 0) + (onSaleOnly ? 1 : 0) + (noRxOnly ? 1 : 0) + pickedBrands.length;
  const clearFilters = () => {
    setGroup("top");
    setPriceLow(null);
    setPriceHigh(null);
    setOnSaleOnly(false);
    setNoRxOnly(false);
    setPickedBrands([]);
  };

  // Unknown address, e.g. #/category/xyz
  if (!info) {
    return (
      <section className="listing-page">
        <div className="container not-found">
          <h1>Page not found</h1>
          <p>This category doesn't exist (anymore).</p>
          <a className="btn-primary inline" href="#/">Back to the home page</a>
        </div>
      </section>
    );
  }

  return (
    <section className="listing-page">
      {/* ---- Title banner ---- */}
      <div className={`page-hero ${info.theme}`}>
        <div className="container page-hero-inner">
          <div className="page-hero-text">
            <nav className="breadcrumb" aria-label="You are here">
              <a href="#/">Home</a>
              <ChevronRight size={14} />
              {info.kind === "brand" && (
                <>
                  {/* Rule 4 — navigate freely: back to "Shop by Brand" on the home page */}
                  <a href="#brands">Brands</a>
                  <ChevronRight size={14} />
                </>
              )}
              <span aria-current="page">{info.title}</span>
            </nav>
            <h1>{info.title}</h1>
            <p>{info.text}</p>
            {products && (
              <span className="page-hero-count">
                {products.length} {products.length === 1 ? "product" : "products"}
              </span>
            )}
          </div>

          {info.photo ? (
            <img className="page-hero-photo" src={info.photo} alt={`${info.title} products`} />
          ) : (
            <span className="page-hero-icon" aria-hidden="true">
              {info.kind === "offers" ? <Percent size={64} strokeWidth={1.5} /> : <Icon name={info.icon} size={64} strokeWidth={1.5} />}
            </span>
          )}
        </div>
      </div>

      <div className="container listing-layout">
        {/* ---- Left side: categories + filters ---- */}
        <aside className={`listing-sidebar ${filtersOpen ? "open" : ""}`}>
          <SideSection title="Categories" open={catsShown} onToggle={() => setCatsShown((o) => !o)}>
            <ul className="side-cats">
              {shopCategories.map((c) => (
                <li key={c.id}>
                  <a
                    href={`#/category/${c.id}`}
                    className={route.page === "category" && route.id === c.id ? "active" : ""}
                  >
                    <Icon name={c.icon} size={16} />
                    {c.name}
                  </a>
                </li>
              ))}
              <li>
                <a href="#/offers" className={route.page === "offers" ? "active offers" : "offers"}>
                  <Percent size={16} />
                  Offers
                </a>
              </li>
            </ul>
          </SideSection>

          <SideSection
            title={activeFilters > 0 ? `Filters (${activeFilters})` : "Filters"}
            open={filtersShown}
            onToggle={() => setFiltersShown((o) => !o)}
            extra={
              activeFilters > 0 && (
                <button type="button" className="link-btn" onClick={clearFilters}>
                  Clear all
                </button>
              )
            }
          >

            {priceMax > priceMin && (
              <>
                <h4>Price</h4>
                <PriceSlider
                  min={priceMin}
                  max={priceMax}
                  low={low}
                  high={high}
                  format={money}
                  onChange={(newLow, newHigh) => {
                    setPriceLow(newLow);
                    setPriceHigh(newHigh);
                  }}
                />
              </>
            )}

            {(route.page !== "offers" || hasRxItems) && <h4>More</h4>}
            {route.page !== "offers" && (
              <label className="check">
                <input type="checkbox" checked={onSaleOnly} onChange={(e) => setOnSaleOnly(e.target.checked)} />
                On sale
              </label>
            )}
            {hasRxItems && (
              <label className="check">
                <input type="checkbox" checked={noRxOnly} onChange={(e) => setNoRxOnly(e.target.checked)} />
                No prescription needed
              </label>
            )}

            {route.page !== "brand" && brandsHere.length > 0 && (
              <>
                <h4>Brand</h4>
                {brandsHere.map((b) => (
                  <label className="check" key={b.id}>
                    <input
                      type="checkbox"
                      checked={pickedBrands.includes(b.id)}
                      onChange={(e) =>
                        setPickedBrands((list) =>
                          e.target.checked ? [...list, b.id] : list.filter((id) => id !== b.id)
                        )
                      }
                    />
                    {b.name}
                  </label>
                ))}
              </>
            )}
          </SideSection>
        </aside>

        {/* ---- Right side: the products ---- */}
        <div className="listing-main">
          <div className="listing-toolbar">
            <button
              type="button"
              className="filters-toggle"
              aria-expanded={filtersOpen}
              onClick={() => {
                setFiltersOpen((o) => !o);
                setFiltersShown(true); // (phones) open straight onto the filters list
              }}
            >
              <SlidersHorizontal size={16} />
              Filters{activeFilters > 0 ? ` (${activeFilters})` : ""}
            </button>

            {/* "Shop by need" list (Medicine only) — opens like the ☰ menu */}
            {groupsHere.length > 0 && (
              <NeedMenu groups={groupsHere} selected={group} onSelect={setGroup} />
            )}

            <span className="listing-count">
              {bestSellersOnly ? (
                <strong className="best-seller-label">Best Sellers</strong>
              ) : (
                <>
                  Showing <strong>{shown.length}</strong> of {products ? products.length : 0}
                </>
              )}
            </span>
            <button
              type="button"
              className="currency-toggle-btn toolbar-currency"
              aria-label={`Prices in ${currency}. Switch currency`}
              onClick={toggleCurrency}
            >
              {currency === "USD" ? "USD / LBP" : "LBP / USD"}
            </button>
            <SortMenu options={SORTS} value={sort} onChange={setSort} />
          </div>

          {products && shown.length === 0 && (
            <div className="empty-state">
              <p>No products match these filters.</p>
              {activeFilters > 0 && (
                <button type="button" className="btn-small" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          )}

          <div className="listing-grid">
            {shown.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// A box on the left (Categories, Filters): the title with an arrow ⌄.
// Click it to open or close the list under it. The arrow turns to show
// which way it is (rule 3 — feedback); "extra" = a button next to the title.
function SideSection({ title, open, onToggle, extra, children }) {
  return (
    <div className={`side-box side-section ${open ? "open" : ""}`}>
      <div className="side-box-head">
        <button type="button" className="side-toggle" aria-expanded={open} onClick={onToggle}>
          <h3>{title}</h3>
          <ChevronDown size={18} className="side-arrow" aria-hidden="true" />
        </button>
        {extra}
      </div>
      {/* the list slides open / closed */}
      <div className="side-body" inert={open ? undefined : ""}>
        <div>{children}</div>
      </div>
    </div>
  );
}
