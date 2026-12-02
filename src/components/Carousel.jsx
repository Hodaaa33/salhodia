import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// A row of cards with < > arrows on the sides.
// Shows 4 at a time on a laptop; the arrows slide one "page".
// At the end, ">" goes back to the start (and "<" at the start goes to the end).
//
// The sliding is our own small animation instead of the browser's
// "smooth scroll", which did not move the row in some browsers.
const SLIDE_MS = 500;

export default function Carousel({ label, children }) {
  const trackRef = useRef(null);
  const busy = useRef(false);

  const slide = (direction) => {
    const track = trackRef.current;
    if (!track || busy.current) return;

    const maxLeft = track.scrollWidth - track.clientWidth;
    const start = track.scrollLeft;
    let target = start + direction * track.clientWidth;
    // (a few pixels of tolerance: the row can rest slightly off the exact edge)
    if (direction > 0 && start >= maxLeft - 8) target = 0; // at the end → back to start
    if (direction < 0 && start <= 8) target = maxLeft; // at the start → to the end
    target = Math.max(0, Math.min(maxLeft, target));
    if (Math.abs(target - start) < 1) return;

    // While moving, switch off "snap" so it doesn't fight the animation
    busy.current = true;
    track.style.scrollSnapType = "none";
    const began = performance.now();
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

    const step = (now) => {
      const t = Math.min(1, (now - began) / SLIDE_MS);
      track.scrollLeft = start + (target - start) * ease(t);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        track.style.scrollSnapType = "";
        busy.current = false;
      }
    };
    requestAnimationFrame(step);
  };

  return (
    <div className="products-carousel">
      <button
        type="button"
        className="carousel-arrow left"
        aria-label={`Previous ${label}`}
        onClick={() => slide(-1)}
      >
        <ChevronLeft size={18} />
      </button>

      <div className="cards-track" ref={trackRef}>
        {children}
      </div>

      <button
        type="button"
        className="carousel-arrow right"
        aria-label={`Next ${label}`}
        onClick={() => slide(1)}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
