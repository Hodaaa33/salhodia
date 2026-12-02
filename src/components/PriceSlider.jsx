import React from "react";

// ============================================================
// A price bar with TWO handles:
//   drag the left handle  → the lowest price you want
//   drag the right handle → the highest price you want
// It is made of two normal range sliders placed on top of each
// other; the green part between the handles is the chosen range.
// ============================================================
export default function PriceSlider({ min, max, low, high, step = 1, onChange, format }) {
  const span = max - min || 1;
  const leftPct = ((low - min) / span) * 100;
  const rightPct = ((high - min) / span) * 100;

  return (
    <div className="price-slider">
      <div className="price-values">
        <span className="price-pill">{format(low)}</span>
        <span className="price-dash">–</span>
        <span className="price-pill">{format(high)}</span>
      </div>

      <div className="price-track-wrap">
        <div className="price-track" />
        <div className="price-fill" style={{ left: `${leftPct}%`, right: `${100 - rightPct}%` }} />

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={low}
          aria-label="Lowest price"
          // never let the left handle pass the right one
          onChange={(e) => onChange(Math.min(Number(e.target.value), high), high)}
          className={low > max - span * 0.1 ? "on-top" : ""}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={high}
          aria-label="Highest price"
          onChange={(e) => onChange(low, Math.max(Number(e.target.value), low))}
        />
      </div>

      <div className="price-limits">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </div>
    </div>
  );
}
