import React, { useRef, useState } from "react";
import {
  BadgeCheck,
  Clock,
  Facebook,
  FileText,
  Instagram,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";

const HERO_SLIDES = [
  {
    titleTop: "Flat 25% Off",
    titleBottom: "medicine order",
    code: "Code: save18",
    badge1: "Win Big Offers\nEvery Day",
    badge2: "Free delivey",
  },
  {
    titleTop: "Up to 30% Off",
    titleBottom: "daily wellness",
    code: "Code: CARE30",
    badge1: "Verified\nPharmacy",
    badge2: "Fast Delivery",
  },
];

const BENEFITS = [
  {
    title: "Secure Payment",
    subtitle: "ALL CARDS ACCEPTED",
  },
  {
    title: "Online Support",
    subtitle: "TECHNICAL 24/7",
  },
  {
    title: "Free Shipping",
    subtitle: "ON ALL ORDERS",
  },
  {
    title: "Discounts Online",
    subtitle: "WEEKEND SALES",
  },
];

const HEALTH_PRODUCTS = [
  {
    id: "hp-1",
    name: "Waterpik Irrigator Complete Care",
    discount: "-20%",
    stockLabel: "",
  },
  {
    id: "hp-2",
    name: "One-Per-Day Multivitamin Bottle",
    discount: "-20%",
    stockLabel: "Out-of Stock",
  },
  {
    id: "hp-3",
    name: "Neuriva Brain Health Capsules",
    discount: "",
    stockLabel: "",
  },
  {
    id: "hp-4",
    name: "Glucosamine Chondroitin Joint Pack",
    discount: "-31%",
    stockLabel: "",
  },
];

// Links shown directly in the row (always visible)
const MAIN_LINKS = [
  { href: "#medicine", label: "Medicine" },
  { href: "#lab-tests", label: "Lab Tests" },
  { href: "#offers", label: "Offers" },
];

// Links shown inside the ☰ menu list
const NAV_LINKS = [
  { href: "#healthcare", label: "Health & Wellness" },
  { href: "#body-care", label: "Body Care" },
  { href: "#skin-care", label: "Skin Care" },
  { href: "#hair-care", label: "Hair Care" },
  { href: "#protein-supplements", label: "Protein Supplements" },
];

// Customer reviews for the Testimonials row (sample reviews — replace with real ones)
const TESTIMONIALS = [
  {
    id: "t-1",
    name: "Sarah M.",
    text: "Fast delivery, authentic pharmacy items, and helpful support whenever I need daily vitamins.",
  },
  {
    id: "t-2",
    name: "Karim H.",
    text: "Uploading my prescription was easy and my order arrived the next day. Very convenient.",
  },
  {
    id: "t-3",
    name: "Lina A.",
    text: "Great prices on skin care, and everything was well packed. I will order again.",
  },
  {
    id: "t-4",
    name: "Omar K.",
    text: "The support team answered all my questions about dosage quickly and kindly.",
  },
  {
    id: "t-5",
    name: "Maya R.",
    text: "I love that I can pay in USD or LBP. Simple website and fast checkout.",
  },
  {
    id: "t-6",
    name: "Rami S.",
    text: "Found the baby care products I needed in one place. Delivery was on time.",
  },
];

// Brands for the "Shop by Brand" row ("ABC" = placeholder until real brands are added)
const BRANDS = [
  { id: "brand-1", name: "ABC", tagline: "Vitamins" },
  { id: "brand-2", name: "ABC", tagline: "Herbal care" },
  { id: "brand-3", name: "ABC", tagline: "Skin care" },
  { id: "brand-4", name: "ABC", tagline: "Hair care" },
  { id: "brand-5", name: "ABC", tagline: "Baby care" },
  { id: "brand-6", name: "ABC", tagline: "Protein" },
];

export default function App() {
  const [currency, setCurrency] = useState("USD");
  const [slideIndex, setSlideIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [cartCount, setCartCount] = useState(0);
  const [toastMessage, setToastMessage] = useState("");
  const [prescriptionFile, setPrescriptionFile] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const startX = useRef(null);
  const brandsTrackRef = useRef(null);
  const testimonialsTrackRef = useRef(null);

  // Slide a row of cards left (-1) or right (+1) by one "page"
  const scrollTrack = (trackRef, direction) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth, behavior: "smooth" });
  };
  const currentSlide = HERO_SLIDES[slideIndex];

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 2400);
  };

  const nextHero = () =>
    setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  const prevHero = () =>
    setSlideIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));

  const onTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (startX.current === null) return;
    const diff = startX.current - e.changedTouches[0].clientX;
    if (diff > 50) nextHero();
    else if (diff < -50) prevHero();
    startX.current = null;
  };
  const onMouseDown = (e) => {
    startX.current = e.clientX;
  };
  const onMouseUp = (e) => {
    if (startX.current === null) return;
    const diff = startX.current - e.clientX;
    if (diff > 50) nextHero();
    else if (diff < -50) prevHero();
    startX.current = null;
  };

  const handleAddToCart = (productName) => {
    const nextCount = cartCount + 1;
    setCartCount(nextCount);
    showToast(`Added "${productName}" (${nextCount} in cart)`);
  };

  const handlePrescriptionUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPrescriptionFile(file.name);
    showToast(`Ordonnance ajoutée : ${file.name}`);
  };

  const filterList = (items) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) => item.name.toLowerCase().includes(q));
  };

  const visibleHealth = filterList(HEALTH_PRODUCTS);
  const badgeLines = currentSlide.badge1.split("\n");

  return (
    <div id="top" className="medilazar-page">
      <header className="main-header">
        {/* Row 1: Logo (left), search (middle), sign in / wishlist / cart (right) */}
        {/* The outer div draws the full-width line under this row */}
        <div className="logo-row-wrap">
        <div className="container logo-row">
          <a href="#top" className="logo-box">
            <span className="logo-title">Salhodia</span>
            <span className="logo-sub">Online pharmacy</span>
          </a>

          <form
            className="search-pill"
            onSubmit={(e) => {
              e.preventDefault();
              showToast(`Recherche : "${searchQuery || "tous"}"`);
            }}
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product"
              aria-label="Search by product"
            />
            <button type="submit" aria-label="Search">
              OK
            </button>
          </form>

          <div className="header-right-actions">
            <button
              type="button"
              className="auth-trigger-btn"
              onClick={() => showToast("Connexion / Inscription")}
            >
              SIGN IN / REGISTER
            </button>

            <button
              type="button"
              className="icon-btn"
              aria-label="Wishlist"
              onClick={() => showToast("Favoris")}
            >
              Wishlist
            </button>

            <button
              type="button"
              className="cart-summary"
              onClick={() => showToast(`Panier : ${cartCount} (${currency})`)}
            >
              <span>Cart</span>
              <strong>({cartCount})</strong>
            </button>
          </div>
        </div>
        </div>

        {/* Row 2: ☰ menu + Medicine / Lab Tests / Offers */}
        <div className="container header-inner">
          {/* ☰ menu button + main links */}
          <div className="left-tools">
            {/* ☰ button + the list that drops down under it */}
            <div className="menu-wrap">
              <button
                type="button"
                className="menu-toggle-btn"
                aria-label="Menu"
                aria-expanded={isMenuOpen}
                onClick={() => setIsMenuOpen((open) => !open)}
              >
                <Menu size={22} />
              </button>

              {isMenuOpen && (
                <nav className="dropdown-menu">
                  {NAV_LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => {
                        showToast(link.label);
                        setIsMenuOpen(false);
                      }}
                    >
                      {link.label}
                    </a>
                  ))}

                  <div className="dropdown-settings">
                    <span>EN</span>
                    <button
                      type="button"
                      className="currency-toggle-btn"
                      onClick={() => {
                        const next = currency === "USD" ? "LBP" : "USD";
                        setCurrency(next);
                        showToast(`Devise : ${next}`);
                      }}
                    >
                      {currency === "USD" ? "USD / LBP" : "LBP / USD"}
                    </button>
                  </div>
                </nav>
              )}
            </div>

            {/* Medicine, Lab Tests, Offers — always visible */}
            <nav className="main-links">
              {MAIN_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => showToast(link.label)}
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Première section uniquement avec swipe */}
      <section
        id="offers"
        className="hero-banner"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
      >
        <div className="container hero-grid">
          <button
            type="button"
            className="slider-arrow left"
            aria-label="Previous slide"
            onClick={() => {
              prevHero();
              showToast("Slide précédent");
            }}
          >
            &lt;
          </button>

          <div className="hero-visual-col">
            <div className="hero-product-img" aria-hidden="true" />
          </div>

          <div className="hero-copy-col">
            <h1>
              {currentSlide.titleTop}
              <br />
              {currentSlide.titleBottom}
            </h1>
            <p className="hero-code">{currentSlide.code}</p>

            <div className="hero-perks">
              <div className="perk-item">
                <span className="perk-icon" aria-hidden="true" />
                <span>
                  {badgeLines[0]}
                  <br />
                  {badgeLines[1]}
                </span>
              </div>
              <div className="perk-item">
                <span className="perk-icon" aria-hidden="true" />
                <span>{currentSlide.badge2}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="slider-arrow right"
            aria-label="Next slide"
            onClick={() => {
              nextHero();
              showToast("Slide suivant");
            }}
          >
            &gt;
          </button>
        </div>
      </section>

      {/* Benefits Strip */}
      <section className="benefits-strip">
        <div className="container benefits-grid">
          {BENEFITS.map((item) => (
            <div className="benefit-box" key={item.title}>
              <span className="benefit-circle" aria-hidden="true" />
              <div>
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Row 5: Health & Wellness section */}
      <section id="healthcare" className="catalog-section">
        <div className="container">
          <div className="section-top-bar">
            <h2>Health &amp; Wellness</h2>
          </div>

          {/* Products with < > arrows on the left and right, in the middle */}
          <div className="products-carousel">
            <button
              type="button"
              className="carousel-arrow left"
              aria-label="Previous health and wellness products"
              onClick={() => showToast("Health & Wellness")}
            >
              &lt;
            </button>

          <div className="products-4col">
            {visibleHealth.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-badges">
                  {product.discount && (
                    <span className="badge-discount">{product.discount}</span>
                  )}
                  {product.stockLabel && (
                    <span className="badge-stock">{product.stockLabel}</span>
                  )}
                </div>

                <div className="product-img-box" aria-hidden="true" />

                <h3 className="product-title">{product.name}</h3>

                <button
                  type="button"
                  className="add-cart-btn"
                  onClick={() => handleAddToCart(product.name)}
                >
                  ADD TO CART
                </button>
              </article>
            ))}
          </div>

            <button
              type="button"
              className="carousel-arrow right"
              aria-label="Next health and wellness products"
              onClick={() => showToast("Health & Wellness")}
            >
              &gt;
            </button>
          </div>
        </div>
      </section>

      {/* Row 6: Shop by Brand */}
      <section id="brands" className="catalog-section">
        <div className="container">
          <div className="section-top-bar">
            <h2>Shop by Brand</h2>
          </div>

          {/* Brands row: shows 4 at a time, < > scroll to see more */}
          <div className="products-carousel">
            <button
              type="button"
              className="carousel-arrow left"
              aria-label="Previous brands"
              onClick={() => scrollTrack(brandsTrackRef, -1)}
            >
              &lt;
            </button>

          <div className="brands-track" ref={brandsTrackRef}>
            {BRANDS.map((brand) => (
              <button
                type="button"
                className="brand-card"
                key={brand.id}
                onClick={() => showToast(brand.name)}
              >
                {/* Empty square: the brand logo image will go here */}
                <span className="brand-logo-box" aria-hidden="true" />
                <span className="brand-name">{brand.name}</span>
                <span className="brand-tagline">{brand.tagline}</span>
              </button>
            ))}
          </div>

            <button
              type="button"
              className="carousel-arrow right"
              aria-label="Next brands"
              onClick={() => scrollTrack(brandsTrackRef, 1)}
            >
              &gt;
            </button>
          </div>
        </div>
      </section>

      {/* Row 7: Testimonials */}
      <section id="testimonials" className="catalog-section">
        <div className="container">
          <div className="section-top-bar">
            <h2>Testimonials</h2>
          </div>

          <div className="products-carousel">
            <button
              type="button"
              className="carousel-arrow left"
              aria-label="Previous reviews"
              onClick={() => scrollTrack(testimonialsTrackRef, -1)}
            >
              &lt;
            </button>

          <div className="cards-track" ref={testimonialsTrackRef}>
            {TESTIMONIALS.map((review) => (
              <article className="review-card" key={review.id}>
                <div className="review-stars" aria-label="5 out of 5 stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={14} fill="currentColor" />
                  ))}
                </div>

                <p className="review-text">“{review.text}”</p>

                <div className="review-author">
                  {/* Circle with the first letter of the name */}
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
          </div>

            <button
              type="button"
              className="carousel-arrow right"
              aria-label="Next reviews"
              onClick={() => scrollTrack(testimonialsTrackRef, 1)}
            >
              &gt;
            </button>
          </div>
        </div>
      </section>

      {/* Row 8: About Us */}
      <section id="about" className="catalog-section about-section">
        <div className="container about-grid">
          {/* Empty box: a photo of the pharmacy or team will go here */}
          <div className="about-img-box" aria-hidden="true" />

          <div className="about-text">
            <small className="about-eyebrow">Trusted since 1985</small>
            <h2>About Us</h2>
            <p>
              For nearly 40 years, Salhodia has been one of the most trusted
              pharmacy names in Lebanon. What started as a small family
              pharmacy in Beirut has grown into a household name, caring for
              generations of families across the country.
            </p>
            <p>
              Today we bring the same care online: genuine medicines, vitamins
              and personal care products, checked by our licensed pharmacists
              and delivered to your door.
            </p>
          </div>
        </div>

        {/* Full-width boxes under the image and the text */}
        <div className="container about-bottom">
          {/* Sample numbers — replace with your real ones */}
          <div className="about-stats">
            <div>
              <strong>40</strong>
              <span>Years of care</span>
            </div>
            <div>
              <strong>1M+</strong>
              <span>Happy customers</span>
            </div>
            <div>
              <strong>25</strong>
              <span>Branches</span>
            </div>
          </div>

          <ul className="about-points">
            <li>
              <ShieldCheck size={20} />
              <span>Licensed pharmacists</span>
            </li>
            <li>
              <BadgeCheck size={20} />
              <span>100% genuine products</span>
            </li>
            <li>
              <Truck size={20} />
              <span>Fast home delivery</span>
            </li>
            <li>
              <Clock size={20} />
              <span>Support 7 days a week</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer className="site-footer">
        <div className="container footer-grid">
          <div className="footer-brand">
            <span className="logo-title">Salhodia</span>
            <span className="logo-sub">Online pharmacy</span>
            <p>Your health, delivered with care.</p>
            <div className="footer-social">
              <a href="#top" aria-label="Facebook">
                <Facebook size={18} />
              </a>
              <a href="#top" aria-label="Instagram">
                <Instagram size={18} />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            {[...MAIN_LINKS, ...NAV_LINKS].map((link) => (
              <a key={link.href} href={link.href}>
                {link.label}
              </a>
            ))}
          </div>

          <div className="footer-col">
            <h4>Help</h4>
            <a href="#about">About Us</a>
            <a href="#top">FAQ</a>
            <a href="#top">Shipping &amp; Delivery</a>
            <a href="#top">Returns</a>
            <a href="#top">Privacy Policy</a>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            {/* Sample contact details — replace with your real ones */}
            <span className="footer-contact">
              <Phone size={16} /> +961 00 000 000
            </span>
            <span className="footer-contact">
              <Mail size={16} /> contact@example.com
            </span>
            <span className="footer-contact">
              <MapPin size={16} /> Beirut, Lebanon
            </span>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="container">
            © {new Date().getFullYear()} Salhodia. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Ordonnance button — fixed at bottom-right while scrolling */}
      <div className="prescription-upload-slot prescription-floating">
        <label className="prescription-btn">
          <FileText size={18} />
          <span className="prescription-label">
            {prescriptionFile ? prescriptionFile : "Ordonnance"}
          </span>
          <input
            type="file"
            accept="image/*,.pdf"
            onChange={handlePrescriptionUpload}
            hidden
          />
        </label>
        {prescriptionFile && (
          <button
            type="button"
            className="prescription-clear"
            aria-label="Supprimer ordonnance"
            onClick={() => {
              setPrescriptionFile("");
              showToast("Ordonnance retirée");
            }}
          >
            ×
          </button>
        )}
      </div>

      {toastMessage && <div className="floating-toast">{toastMessage}</div>}
    </div>
  );
}