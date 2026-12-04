import React from "react";
import { Star } from "lucide-react";
import { getBrands, getTestimonials } from "../services/api.js";
import { useData } from "../utils/useData.js";
import { aboutPoints, aboutStats, benefits, site } from "../data/site.js";
import Carousel from "./Carousel.jsx";
import Icon from "./Icon.jsx";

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

  return (
    <section id="testimonials" className="catalog-section">
      <div className="container">
        <div className="section-top-bar">
          <h2>Testimonials</h2>
        </div>
        {reviews && (
          <Carousel label="reviews">
            {reviews.map((review) => (
              <article className="review-card" key={review.id}>
                <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={14} fill={n <= review.rating ? "currentColor" : "none"} />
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

  return (
    <section id="about" className="catalog-section about-section soft-bg">
      <div className="container about-grid">
        {/* our pharmacy (photo in public/about.jpg) */}
        <figure className="about-img-box">
          <img
            src="/about.jpg"
            alt="A Salhodia pharmacist helping a customer at the prescriptions and consultation counter"
            loading="lazy"
          />
          <figcaption className="about-img-caption">Caring for Lebanon since {site.foundedYear}</figcaption>
        </figure>

        <div className="about-text">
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
          {aboutStats.map((s) => (
            <div key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>

        <ul className="about-points">
          {aboutPoints.map((p) => (
            <li key={p.text}>
              <Icon name={p.icon} size={20} />
              <span>{p.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
