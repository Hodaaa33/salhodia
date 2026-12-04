import React, { useEffect, useRef, useState } from "react";
import { Bell, ShoppingBag, User } from "lucide-react";
import { useStore } from "../context/StoreContext.jsx";
import { site } from "../data/site.js";
import { shopCategories } from "../data/categories.js";
import Icon from "./Icon.jsx";
import SearchBox from "./SearchBox.jsx";
import { useEscape } from "../utils/useEscape.js";

// Top of the page: logo, search, sign in, Notify Me (bell), cart (row 1)
// and ☰ menu + Medicine / Lab Tests / Offers (row 2).
export default function Header({ route, searchQuery, onSearch }) {
  const { cartCount, wishlist, currency, toggleCurrency, setDrawer, setAuthOpen, member } = useStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  useEscape(isMenuOpen, () => setIsMenuOpen(false));
  const menuRef = useRef(null);

  // Is this category the page we are on? (to highlight its link)
  const isActive = (id) => route.page === "category" && route.id === id;

  const mainLinks = shopCategories.filter((c) => c.inMenu === "main");
  const dropdownLinks = shopCategories.filter((c) => c.inMenu === "dropdown");

  // Close the ☰ list when clicking anywhere else on the page
  useEffect(() => {
    if (!isMenuOpen) return;
    const closeIfOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setIsMenuOpen(false);
    };
    document.addEventListener("mousedown", closeIfOutside);
    return () => document.removeEventListener("mousedown", closeIfOutside);
  }, [isMenuOpen]);

  return (
    <header className="main-header">
      <div className="logo-row-wrap">
        <div className="container logo-row">
          <a href="#/" className="logo-box" aria-label={`${site.name} home`} onClick={() => window.scrollTo(0, 0)}>
            {/* the green pharmacy cross */}
            <svg className="logo-mark" viewBox="0 0 40 40" aria-hidden="true">
              <path d="M14 3h12a2 2 0 0 1 2 2v9h9a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-9v9a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2v-9H3a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h9V5a2 2 0 0 1 2-2z" />
            </svg>
            <span>
              <span className="logo-title">{site.name}</span>
              <span className="logo-sub">{site.tagline}</span>
            </span>
          </a>

          {/* search box + predictions while typing */}
          <SearchBox query={searchQuery} onSearch={onSearch} />

          <div className="header-right-actions">
            <button
              type="button"
              className={`header-icon-btn ${member ? "signed-in" : ""}`}
              aria-label={member ? `My account (${member.fullName})` : "Sign in / Register"}
              data-tip={member ? `Hi, ${member.fullName.split(" ")[0]}` : "Sign in / Register"}
              onClick={() => setAuthOpen(true)}
            >
              <User size={20} />
              {member && <span className="member-dot" aria-hidden="true" />}
            </button>

            <button
              type="button"
              className="header-icon-btn"
              aria-label="Notify Me"
              data-tip="Notify Me"
              onClick={() => setDrawer("wishlist")}
            >
              <Bell size={20} />
              {wishlist.length > 0 && <span className="count-dot">{wishlist.length}</span>}
            </button>

            <button
              type="button"
              className="header-icon-btn cart-icon-btn"
              aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              data-tip="Cart"
              onClick={() => setDrawer("cart")}
            >
              <ShoppingBag size={20} />
              {/* "key" restarts the little pop animation each time the number changes */}
              {cartCount > 0 && (
                <span className="count-dot pop" key={cartCount}>
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2 (☰ + Medicine / Lab Tests / Offers) only on the home page —
          category pages already list every category on their left side */}
      {route.page === "home" && (
      <div className="container header-inner">
        <div className="left-tools">
          <div className="menu-wrap" ref={menuRef}>
            <button
              type="button"
              className="menu-toggle-btn"
              aria-label="All categories"
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((open) => !open)}
            >
              {/* 3 lines drawn with CSS — they turn into an X when the menu is open */}
              <span className="burger" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>

            {isMenuOpen && (
              <nav className="dropdown-menu">
                {dropdownLinks.map((cat) => (
                  <a
                    key={cat.id}
                    href={`#/category/${cat.id}`}
                    className={isActive(cat.id) ? "active" : ""}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <Icon name={cat.icon} size={16} />
                    {cat.name}
                  </a>
                ))}

                <div className="dropdown-settings">
                  <span>EN</span>
                  <button type="button" className="currency-toggle-btn" onClick={toggleCurrency}>
                    {currency === "USD" ? "USD / LBP" : "LBP / USD"}
                  </button>
                </div>
              </nav>
            )}
          </div>

          <nav className="main-links">
            {mainLinks.map((cat) => (
              <a
                key={cat.id}
                href={`#/category/${cat.id}`}
                className={isActive(cat.id) ? "active" : ""}
              >
                {cat.name}
              </a>
            ))}
            <a href="#/offers" className={`offers-link ${route.page === "offers" ? "active" : ""}`}>
              Offers
            </a>
          </nav>
        </div>

        <button type="button" className="currency-toggle-btn header-currency" onClick={toggleCurrency}>
          {currency}
        </button>
      </div>
      )}
    </header>
  );
}
