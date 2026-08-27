import React, { useState } from 'react';
import { Star, Eye, Plus, ShoppingCart, SlidersHorizontal } from 'lucide-react';

export default function ProductGrid({
  products,
  selectedCategory,
  searchTerm,
  onQuickView,
  onAddToCart
}) {
  const [sortBy, setSortBy] = useState('featured');

  // Filter products by category & search term
  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === 'all' || product.category === selectedCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sort products
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // default featured
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <section className="products-section">
      <div className="container">
        {/* Controls bar (Results count & Sort selector) */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
          <p style={{ color: 'var(--text-muted)', fontWeight: '500' }}>
            Showing <strong style={{ color: 'var(--text-heading)' }}>{sortedProducts.length}</strong> items
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <SlidersHorizontal size={18} style={{ color: 'var(--text-muted)' }} />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: 'var(--radius-md)',
                border: '1.5px solid var(--border-medium)',
                background: 'var(--bg-main)',
                color: 'var(--text-main)',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              <option value="featured">Sort by: Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Empty state */}
        {sortedProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 1rem', background: 'var(--bg-main)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--border-medium)' }}>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No products found</h3>
            <p style={{ color: 'var(--text-muted)' }}>Try adjusting your search filter or category selection.</p>
          </div>
        ) : (
          <div className="product-grid">
            {sortedProducts.map((product) => (
              <div key={product.id} className="product-card">
                <div className="card-image-container">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="card-image"
                    loading="lazy"
                  />
                  <span className="category-tag">{product.category}</span>
                  <button
                    className="quick-view-btn"
                    onClick={() => onQuickView(product)}
                    title="Quick View Details"
                  >
                    <Eye size={18} />
                  </button>
                </div>

                <div className="card-content">
                  <div className="rating-row">
                    <Star size={14} fill="#F59E0B" color="#F59E0B" />
                    <span>{product.rating}</span>
                    <span className="reviews">({product.reviews} reviews)</span>
                  </div>

                  <h3 className="product-title">{product.name}</h3>
                  <p className="product-description">{product.description}</p>

                  <div className="card-footer">
                    <div>
                      <div className="product-price">{formatCurrency(product.price)}</div>
                      {product.originalPrice && (
                        <span style={{ textDecoration: 'line-through', fontSize: '0.8rem', color: 'var(--text-light)' }}>
                          {formatCurrency(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    <button
                      className="add-cart-btn"
                      onClick={() => onAddToCart(product)}
                    >
                      <Plus size={16} /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
