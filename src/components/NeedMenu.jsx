import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

// ============================================================
// "Shop by need" — a button that opens a plain list of medicine
// groups (same look as the ☰ menu, text only).
//   Nothing chosen  → the 20 best-selling medicines (first view)
//   "All medicines" → every medicine
//   Click a group   → show only that kind of medicine
//   Click it again  → back to the 20 best-sellers
//   groups   = [{ id, name }]
//   selected = "top" (nothing chosen), "all", or a group id
// ============================================================
export default function NeedMenu({ groups, selected, onSelect }) {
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

  const pick = (id) => {
    onSelect(selected === id ? "top" : id);
    setOpen(false);
  };

  return (
    <div className="need-menu" ref={boxRef}>
      <button
        type="button"
        className={`need-toggle ${selected !== "top" ? "chosen" : ""}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        Shop by need
        <ChevronDown size={16} className="need-chevron" aria-hidden="true" />
      </button>

      {open && (
        <div className="need-popup" role="menu">
          <button
            type="button"
            role="menuitemradio"
            aria-checked={selected === "all"}
            className={`need-all ${selected === "all" ? "active" : ""}`}
            onClick={() => {
              onSelect("all");
              setOpen(false);
            }}
          >
            All medicines
          </button>
          {groups.map((g) => (
            <button
              type="button"
              role="menuitemcheckbox"
              aria-checked={selected === g.id}
              key={g.id}
              className={selected === g.id ? "active" : ""}
              onClick={() => pick(g.id)}
            >
              {g.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
