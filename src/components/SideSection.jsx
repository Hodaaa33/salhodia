import React, { useState } from "react";
import { ChevronDown, Percent } from "lucide-react";
import { shopCategories } from "../data/categories.js";
import Icon from "./Icon.jsx";

// A box on the left of a page (Categories, Filters): the title with an arrow ⌄.
// Click it to open or close the list under it. The arrow turns to show
// which way it is (rule 3 — feedback); "extra" = a button next to the title.
export function SideSection({ title, open, onToggle, extra, children }) {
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

// The "Categories ⌄" box — the same on every page that has a left side
// (category, brand, offers and Lab Tests pages). Rule 2 — consistency.
export function CategoriesBox({ route }) {
  const [open, setOpen] = useState(false);
  return (
    <SideSection title="Categories" open={open} onToggle={() => setOpen((o) => !o)}>
      <ul className="side-cats">
        {shopCategories.map((c) => (
          <li key={c.id}>
            <a href={`#/category/${c.id}`} className={route.page === "category" && route.id === c.id ? "active" : ""}>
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
  );
}
