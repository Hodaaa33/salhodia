import React, { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { getBrands, getTestimonials } from "../services/api.js";
import { useData } from "../utils/useData.js";
import { aboutPoints, aboutStats, benefits, site } from "../data/site.js";
import Carousel from "./Carousel.jsx";
import Icon from "./Icon.jsx";
import { useCountUp, useReveal } from "../utils/useReveal.js";

// ---------- The 4 boxes under the banner ----------
// They move sideways nonstop, like a news ticker.
// The list is repeated so the movement loops with no gap.
export function Benefits() {
  // Enough copies to fill even a very wide screen
  const oneRound = [...benefits, ...benefits];

  return (
    <section className="benefits-strip" aria-label="Why shop with us">
      <div className="benefits-marquee">
        {[0, 1].map((copy) => (
          <div className="benefits-row" key={copy} aria-hidden={copy === 1}>
            {oneRound.map((item, i) => (
              <div className="benefit-box" key={`${item.title}-${i}`}>
                <span className="benefit-circle" aria-hidden="true">
                  <Icon name={item.icon} size={18} />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.subtitle}</small>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

// ---------- Shop by Brand ----------
export function BrandsSection({ onShow }) {
  const brands = useData(getBrands);

  return (
    <section id="brands" className="catalog-section soft-bg">
      <div className="container">
        <div className="section-top-bar">
          <h2>Shop by Brand</h2>
        </div>
        {brands && (
          <Carousel label="brands">
            {/* only brands that have a banner photo */}
            {brands.filter((b) => b.logo).map((brand) => (
              <button
                type="button"
                className="brand-card"
                key={brand.id}
                onClick={() => onShow({ type: "brand", value: brand.id })}
              >
                <span className={`brand-logo-box ${brand.logo ? "has-photo" : ""}`} aria-hidden="true">
                  {brand.logo ? (
                    <img src={brand.logo} alt="" loading="lazy" />
                  ) : (
                    <>
                      <Icon name={brand.icon} size={40} strokeWidth={1.5} />
                      <span className="brand-wordmark">{brand.name}</span>
                    </>
                  )}
                </span>
                <span className="brand-name">{brand.name}</span>
                <span className="brand-tagline">{brand.tagline}</span>
              </button>
            ))}
          </Carousel>
        )}
      </div>
    </section>
  );
}

// ---------- Testimonials ----------
export function Testimonials() {
  const reviews = useData(getTestimonials);
  const [ref, visible] = useReveal();

  return (
    <section id="testimonials" ref={ref} className={`catalog-section reveal-section ${visible ? "is-visible" : ""}`}>
      <div className="container">
        <div className="section-top-bar reveal">
          <h2>Testimonials</h2>
        </div>
        {reviews && (
          <Carousel label="reviews">
            {reviews.map((review, i) => (
              // each card appears a little after the one before it
              <article className="review-card reveal" style={{ "--delay": `${Math.min(i, 5) * 120}ms` }} key={review.id}>
                <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star
                      key={n}
                      size={14}
                      fill={n <= review.rating ? "currentColor" : "none"}
                      style={{ "--star": `${n * 80}ms` }}
                    />
                  ))}
                </div>
                <p className="review-text">“{review.text}”</p>
                <div className="review-author">
                  <span className="review-avatar" aria-hidden="true">
                    {review.name.charAt(0)}
                  </span>
                  <div>
                    <strong>{review.name}</strong>
                    <small>Verified Buyer</small>
                  </div>
                </div>
              </article>
            ))}
          </Carousel>
        )}
      </div>
    </section>
  );
}

// ---------- About Us ----------
export function About() {
  const years = new Date().getFullYear() - site.foundedYear;
  const [ref, visible] = useReveal();

  return (
    <section
      id="about"
      ref={ref}
      className={`catalog-section about-section soft-bg reveal-section ${visible ? "is-visible" : ""}`}
    >
      <div className="container about-grid">
        {/* our pharmacy (photo in public/about.jpg) — slides in from the left */}
        <figure className="about-img-box reveal from-left">
          <img
            src="/about.jpg"
            alt="A Salhodia pharmacist helping a customer at the prescriptions and consultation counter"
            loading="lazy"
          />
          <figcaption className="about-img-caption">Caring for Lebanon since {site.foundedYear}</figcaption>
        </figure>

        {/* the text slides in from the right */}
        <div className="about-text reveal from-right" style={{ "--delay": "150ms" }}>
          <small className="about-eyebrow">Trusted since {site.foundedYear}</small>
          <h2>About Us</h2>
          <p>
            For over {Math.floor(years / 10) * 10} years, {site.name} has been one of the most trusted pharmacy
            names in Lebanon. What started as a small family pharmacy in Beirut has grown
            into a household name, caring for generations of families across the country.
          </p>
          <p>
            Today we bring the same care online: genuine medicines, vitamins and personal
            care products, checked by our licensed pharmacists and delivered to your door.
          </p>
        </div>
      </div>

      <div className="container about-bottom">
        <div className="about-stats">
          {aboutStats.map((s, i) => (
            <Stat key={s.label} stat={s} delay={300 + i * 250} />
          ))}
        </div>

        <ul className="about-points">
          {aboutPoints.map((p, i) => (
            <li key={p.text} className="reveal" style={{ "--delay": `${600 + i * 100}ms` }}>
              <Icon name={p.icon} size={20} />
              <span>{p.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// One number box under About Us.
// When the box itself is on the screen, it slides in, then the number
// counts up from 0 ("0 → 40+", "0 → 250K → 1M+") while a green bar fills
// under it; at the end the number does a small "pop".
function Stat({ stat, delay }) {
  const [ref, visible] = useReveal(0.6);
  const [start, setStart] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const wait = setTimeout(() => setStart(true), delay); // one box after the other
    return () => clearTimeout(wait);
  }, [visible, delay]);
  const { text, progress, done } = useCountUp(stat.value, start);

  return (
    <div ref={ref} className={`stat-box reveal ${done && start ? "done" : ""}`} style={{ "--delay": `${delay - 300}ms` }}>
      <strong aria-label={stat.value}>{text}</strong>
      <span>{stat.label}</span>
      <i className="stat-bar" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}
