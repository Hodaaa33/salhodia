import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

// ============================================================
// "Sort by" — our own dropdown (the browser's built-in one is blue
// and can't be recoloured). Same look as "Shop by need".
//   options  = { key: { label } }
//   value    = the chosen key
// ============================================================
export default function SortMenu({ options, value, onChange }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  // Close when clicking anywhere else, or pressing Escape
  useEffect(() => {
    if (!open) return;
    const onClick = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="sort-menu" ref={boxRef}>
      <span className="sort-label">Sort by</span>
      <button
        type="button"
        className="sort-toggle"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {options[value].label}
        <ChevronDown size={16} className="need-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="need-popup sort-popup" role="menu">
          {Object.entries(options).map(([key, option]) => (
            <button
              type="button"
              role="menuitemradio"
              aria-checked={value === key}
              key={key}
              className={value === key ? "active" : ""}
              onClick={() => {
                onChange(key);
                setOpen(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
