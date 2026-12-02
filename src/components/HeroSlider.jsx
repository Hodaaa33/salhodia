import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Gift, Truck } from "lucide-react";
import { getHeroSlides } from "../services/api.js";
import { useData } from "../utils/useData.js";

// The banner slides to the next one every 5 seconds — the usual speed
// on shopping sites: enough time to read the offer and the code.
const AUTO_SLIDE_MS = 5000;

// How long one slide movement takes (must match "transition" in styles.css)
const SLIDE_MS = 900;

// The big banner: all slides sit side by side in a long strip,
// and the strip slides left/right to show one at a time.
// Swipe, arrows, dots — and it moves by itself every few seconds
// (it pauses while the mouse is over it, so people can read it).
//
// To always move in ONE direction (never sliding back to the start),
// a copy of the first slide is placed at the end. When the strip
// reaches that copy, it jumps back to the real first slide without
// animation — it looks identical, so the customer doesn't notice.
export default function HeroSlider({ onShow }) {
  const slides = useData(getHeroSlides);
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true); // false = jump instantly
  const [paused, setPaused] = useState(false);
  const startX = useRef(null);

  const count = slides?.length || 0;

  // Turn the animation back on right after an invisible jump
  useEffect(() => {
    if (animate) return;
    const frame = requestAnimationFrame(() =>
      requestAnimationFrame(() => setAnimate(true))
    );
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  const next = () => {
    setAnimate(true);
    setIndex((i) => Math.min(i + 1, count));
  };

  const prev = () => {
    if (index === 0) {
      // Jump to the copy at the end, then slide back one
      setAnimate(false);
      setIndex(count);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setAnimate(true);
          setIndex(count - 1);
        })
      );
    } else {
      setAnimate(true);
      setIndex((i) => i - 1);
    }
  };

  // After sliding onto the copy (slide takes 0.9s), jump back to the real first slide
  useEffect(() => {
    if (!count || index !== count || !animate) return;
    const timer = setTimeout(() => {
      setAnimate(false);
      setIndex(0);
    }, SLIDE_MS + 50);
    return () => clearTimeout(timer);
  }, [index, count, animate]);

  // Auto-slide: always "next" (one direction only)
  useEffect(() => {
    if (!count || paused) return;
    const timer = setInterval(next, AUTO_SLIDE_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, paused, index]); // "index" restarts the timer after a manual click

  if (!slides) return <section className="hero-banner hero-loading" />;

  const swipeEnd = (x) => {
    if (startX.current === null) return;
    const diff = startX.current - x;
    if (diff > 50) next();
    else if (diff < -50) prev();
    startX.current = null;
  };

  return (
    <section
      id="offers"
      className="hero-banner photo-slides"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => swipeEnd(e.changedTouches[0].clientX)}
      onMouseDown={(e) => (startX.current = e.clientX)}
      onMouseUp={(e) => swipeEnd(e.clientX)}
    >
      {/* Each slide = its own photo + its own text, side by side in one
          long strip; the strip glides to show the next slide. */}
      <div className="hero-viewport">
        <div
          className="hero-track"
          style={{
            transform: `translateX(-${index * 100}%)`,
            transition: animate ? undefined : "none",
          }}
        >
          {[...slides, slides[0]].map((slide, i) => {
            const [perkLine1, perkLine2] = slide.perk1.split("\n");
            return (
              <div
                className="hero-slide"
                key={`${slide.id}-${i}`}
                aria-hidden={i !== index}
                style={{ "--slide-bg": slide.bgColor }}
              >
                {/* the photo, on the left; its right side fades out softly */}
                <img
                  className="hero-slide-photo"
                  src={slide.image}
                  alt=""
                  draggable="false"
                  style={{ objectPosition: slide.photoFocus || "left center" }}
                />

                <div className="container hero-slide-inner">
                  <div className="hero-photo-space" aria-hidden="true" />

                  <div className="hero-copy-col">
                    <h1>
                      {slide.titleTop}
                      <br />
                      <span className="hero-accent">{slide.titleBottom}</span>
                    </h1>
                    <p className="hero-code">
                      Use code <strong>{slide.code}</strong> at checkout
                    </p>

                    <button
                      type="button"
                      className="hero-cta"
                      tabIndex={i === index ? 0 : -1}
                      onClick={() => onShow(slide.goTo)}
                    >
                      Shop now
                    </button>

                    <div className="hero-perks">
                      <div className="perk-item">
                        <span className="perk-icon" aria-hidden="true">
                          <Gift size={18} />
                        </span>
                        <span>
                          {perkLine1}
                          {perkLine2 && <br />}
                          {perkLine2}
                        </span>
                      </div>
                      <div className="perk-item">
                        <span className="perk-icon" aria-hidden="true">
                          <Truck size={18} />
                        </span>
                        <span>{slide.perk2}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button type="button" className="slider-arrow hero-arrow left" aria-label="Previous slide" onClick={prev}>
        <ChevronLeft size={18} />
      </button>
      <button type="button" className="slider-arrow hero-arrow right" aria-label="Next slide" onClick={next}>
        <ChevronRight size={18} />
      </button>

      <div className="hero-dots">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            className={i === index % count ? "active" : ""}
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => {
              setAnimate(true);
              setIndex(i);
            }}
          />
        ))}
      </div>
    </section>
  );
}
