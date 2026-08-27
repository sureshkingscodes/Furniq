import React from 'react';
import { Layers, Mail, Phone, MapPin, Send } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand Info */}
          <div className="footer-brand">
            <h2>
              FURN<span>IQ</span>
            </h2>
            <p>
              Furniq is a luxury furniture brand engineering state-of-the-art Client Tables, Conference Tables, Dining Tables, and Executive Office Workstations with premium materials and timeless craftsmanship.
            </p>
            <div style={{ display: 'flex', gap: '1rem', color: '#9CA3AF' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                <Phone size={16} style={{ color: 'var(--primary-red)' }} /> +91 (800) 487-6471
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                <Mail size={16} style={{ color: 'var(--primary-red)' }} /> support@furniq.com
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="footer-title">Categories</h4>
            <ul className="footer-links">
              <li><a href="#categories-section">Client Tables</a></li>
              <li><a href="#categories-section">Conference Tables</a></li>
              <li><a href="#categories-section">Dining Tables</a></li>
              <li><a href="#categories-section">Office Workstations</a></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="footer-title">Customer Care</h4>
            <ul className="footer-links">
              <li><a href="#">Shipping & Delivery</a></li>
              <li><a href="#">5-Year Structural Warranty</a></li>
              <li><a href="#">Custom Design Quotes</a></li>
              <li><a href="#">Razorpay Secure Checkout</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="footer-title">Stay Updated</h4>
            <p style={{ fontSize: '0.85rem', color: '#9CA3AF', marginBottom: '1rem' }}>
              Subscribe to receive exclusive preview invitations and catalog updates.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert('Thank you for subscribing to Furniq!'); }} className="newsletter-form">
              <input
                type="email"
                placeholder="Enter your email"
                required
                className="newsletter-input"
              />
              <button type="submit" className="btn-primary" style={{ padding: '0.65rem 1rem' }}>
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Furniq E-Commerce Inc. All rights reserved. Powered by Supabase & Razorpay.</p>
        </div>
      </div>
    </footer>
  );
}
