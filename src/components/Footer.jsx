import React from "react";
import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { site } from "../data/site.js";
import { shopCategories } from "../data/categories.js";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <span className="logo-title">{site.name}</span>
          <span className="logo-sub">{site.tagline}</span>
          <p>{site.slogan}</p>
          <div className="footer-social">
            <a href={site.social.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
              <Facebook size={18} />
            </a>
            <a href={site.social.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram size={18} />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          {shopCategories.map((cat) => (
            <a key={cat.id} href={`#/category/${cat.id}`}>
              {cat.name}
            </a>
          ))}
          <a href="#/offers">Offers</a>
        </div>

        <div className="footer-col">
          <h4>Help</h4>
          <a href="#about">About Us</a>
          <a href={`mailto:${site.email}`}>FAQ</a>
          <a href={`mailto:${site.email}`}>Shipping &amp; Delivery</a>
          <a href={`mailto:${site.email}`}>Returns</a>
          <a href={`mailto:${site.email}`}>Privacy Policy</a>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <a className="footer-contact" href={`tel:${site.phone.replace(/\s/g, "")}`}>
            <Phone size={16} /> {site.phone}
          </a>
          <a className="footer-contact" href={`mailto:${site.email}`}>
            <Mail size={16} /> {site.email}
          </a>
          <span className="footer-contact">
            <MapPin size={16} /> {site.address}
          </span>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
