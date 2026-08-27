import React from 'react';
import { ArrowRight, ShieldCheck, Truck, Sparkles } from 'lucide-react';

export default function HeroSection({ onShopNowClick }) {
  return (
    <section className="hero-banner">
      <div className="container hero-grid">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={16} /> Premium Furniture Collection 2026
          </div>
          <h1 className="hero-title">
            Architectural Tables <span>Crafted</span> for Superior Spaces
          </h1>
          <p className="hero-subtitle">
            Transform your workplace and home with our premium range of Client Tables, Conference Tables, Dining Tables, and Ergonomic Office Workstations.
          </p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={onShopNowClick}>
              Explore Collection <ArrowRight size={18} />
            </button>
            <a href="#categories-section" className="btn-secondary">
              Browse Categories
            </a>
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <h3>100%</h3>
              <p>Solid Wood & Steel</p>
            </div>
            <div className="stat-item">
              <h3>5-Year</h3>
              <p>Structural Warranty</p>
            </div>
            <div className="stat-item">
              <h3>Free</h3>
              <p>Pan-India Delivery</p>
            </div>
          </div>
        </div>
        <div className="hero-image-wrapper">
          <img
            src="/images/Conference Table/Image 1.jpg"
            alt="Grand Summit Conference Table"
            className="hero-img"
          />
        </div>
      </div>
    </section>
  );
}
