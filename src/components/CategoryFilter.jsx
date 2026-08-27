import React from 'react';
import { CATEGORIES } from '../data/initialProducts';

export default function CategoryFilter({ selectedCategory, onSelectCategory, products }) {
  const getCategoryCount = (catId) => {
    if (catId === 'all') return products.length;
    return products.filter((p) => p.category === catId).length;
  };

  return (
    <div id="categories-section" className="section-header" style={{ paddingTop: '2rem' }}>
      <h2 className="section-title">Explore By Category</h2>
      <p className="section-subtitle">Find the perfect table tailored for client rooms, boardrooms, dining areas, and workstations</p>
      
      <div className="category-tabs" style={{ marginTop: '1.5rem' }}>
        {CATEGORIES.map((cat) => {
          const count = getCategoryCount(cat.id);
          const isActive = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              className={`category-tab ${isActive ? 'active' : ''}`}
              onClick={() => onSelectCategory(cat.id)}
            >
              <span>{cat.name}</span>
              <span className="count-badge">{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
