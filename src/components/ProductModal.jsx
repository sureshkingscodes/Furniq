import React, { useState } from 'react';
import { X, Star, ShoppingBag, ShieldCheck, Truck, Check } from 'lucide-react';

export default function ProductModal({ product, onClose, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleAdd = () => {
    onAddToCart(product, quantity);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-modal-btn" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', padding: '2rem' }}>
          {/* Product Image */}
          <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', background: 'var(--bg-surface)', display: 'flex', alignItems: 'center' }}>
            <img
              src={product.image}
              alt={product.name}
              style={{ width: '100%', height: '340px', objectFit: 'cover' }}
            />
          </div>

          {/* Product Details */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ color: 'var(--primary-red)', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              {product.category}
            </span>

            <h2 style={{ fontSize: '1.5rem', fontWeight: '800', marginTop: '0.25rem', marginBottom: '0.5rem' }}>
              {product.name}
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', color: '#F59E0B' }}>
                <Star size={16} fill="#F59E0B" />
                <span style={{ fontWeight: '700', marginLeft: '0.25rem', fontSize: '0.9rem', color: 'var(--text-main)' }}>{product.rating}</span>
              </div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>({product.reviews} customer reviews)</span>
            </div>

            <div style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--primary-red)', marginBottom: '1rem' }}>
              {formatCurrency(product.price)}{' '}
              {product.originalPrice && (
                <span style={{ textDecoration: 'line-through', fontSize: '1rem', color: 'var(--text-light)', fontWeight: '400', marginLeft: '0.5rem' }}>
                  {formatCurrency(product.originalPrice)}
                </span>
              )}
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '1.25rem', lineHeight: '1.5' }}>
              {product.description}
            </p>

            {/* Specifications */}
            <div style={{ background: 'var(--bg-surface)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.875rem' }}>
              <div><strong>Material:</strong> {product.material}</div>
              <div><strong>Dimensions:</strong> {product.dimensions}</div>
              <div style={{ color: '#059669', display: 'flex', alignItems: 'center', gap: '0.3rem', fontWeight: '600' }}>
                <Check size={16} /> In Stock & Ready for Immediate Dispatch
              </div>
            </div>

            {/* Quantity Selector & Add to Cart */}
            <div style={{ marginTop: 'auto', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div className="quantity-controls" style={{ padding: '0.4rem 0.6rem' }}>
                <button
                  className="qty-btn"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </button>
                <span style={{ fontWeight: '700', width: '30px', textAlign: 'center' }}>{quantity}</span>
                <button
                  className="qty-btn"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>

              <button
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={handleAdd}
              >
                <ShoppingBag size={18} /> Add {quantity} to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
