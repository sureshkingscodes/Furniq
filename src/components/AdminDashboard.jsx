import React, { useState } from 'react';
import { X, Plus, Package, Layers, Trash2, Edit3, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export default function AdminDashboard({
  isOpen,
  onClose,
  categories,
  onAddCategory,
  products,
  onAddProduct,
  onDeleteProduct,
  orders
}) {
  const [activeTab, setActiveTab] = useState('add-product');

  // New Product Form State
  const [productForm, setProductForm] = useState({
    name: '',
    category: categories[1]?.name || 'Client Table',
    price: '',
    originalPrice: '',
    image: '',
    description: '',
    material: '',
    dimensions: '',
    inStock: true
  });

  // New Category Form State
  const [newCatName, setNewCatName] = useState('');
  const [msg, setMsg] = useState({ text: '', type: '' });

  if (!isOpen) return null;

  const handleProductInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProductForm({
      ...productForm,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name || !productForm.price || !productForm.category) {
      setMsg({ text: 'Please fill in product name, price, and category.', type: 'error' });
      return;
    }

    const newProduct = {
      id: 'prod-' + Date.now(),
      name: productForm.name,
      category: productForm.category,
      price: parseFloat(productForm.price),
      originalPrice: productForm.originalPrice ? parseFloat(productForm.originalPrice) : null,
      rating: 5.0,
      reviews: 1,
      image: productForm.image || '/images/Client Table/Image 1.jpg',
      description: productForm.description || 'Premium engineered table crafted with precision materials.',
      material: productForm.material || 'Solid Wood & Steel',
      dimensions: productForm.dimensions || '150cm x 80cm x 75cm',
      inStock: productForm.inStock
    };

    // Save to Supabase if configured
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('products').insert([newProduct]);
      if (error) {
        console.error('Supabase product insert error:', error);
      }
    }

    onAddProduct(newProduct);
    setMsg({ text: `Product "${newProduct.name}" added successfully!`, type: 'success' });
    setProductForm({
      name: '',
      category: categories[1]?.name || 'Client Table',
      price: '',
      originalPrice: '',
      image: '',
      description: '',
      material: '',
      dimensions: '',
      inStock: true
    });

    setTimeout(() => setMsg({ text: '', type: '' }), 4000);
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const catName = newCatName.trim();
    const catSlug = catName.toLowerCase().replace(/\s+/g, '-');

    if (categories.some((c) => c.name.toLowerCase() === catName.toLowerCase())) {
      setMsg({ text: `Category "${catName}" already exists!`, type: 'error' });
      return;
    }

    // Save to Supabase if configured
    if (isSupabaseConfigured && supabase) {
      await supabase.from('categories').insert([{ name: catName, slug: catSlug }]);
    }

    const newCategoryObj = {
      id: catSlug,
      name: catName
    };

    onAddCategory(newCategoryObj);
    setMsg({ text: `Category "${catName}" created successfully!`, type: 'success' });
    setNewCatName('');

    setTimeout(() => setMsg({ text: '', type: '' }), 4000);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px', padding: '2rem' }}>
        <button className="close-modal-btn" onClick={onClose} aria-label="Close admin modal">
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'var(--primary-red)', color: 'white', padding: '0.6rem', borderRadius: 'var(--radius-md)' }}>
            <ShieldCheck size={26} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Furniq Store Admin Portal</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Manage products, categories, and customer orders</p>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1.5px solid var(--border-medium)', marginBottom: '1.5rem' }}>
          <button
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '700',
              fontSize: '0.9rem',
              borderBottom: activeTab === 'add-product' ? '3px solid var(--primary-red)' : 'none',
              color: activeTab === 'add-product' ? 'var(--primary-red)' : 'var(--text-muted)'
            }}
            onClick={() => setActiveTab('add-product')}
          >
            <Plus size={16} style={{ display: 'inline', marginRight: '0.3rem' }} /> Add New Product
          </button>

          <button
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '700',
              fontSize: '0.9rem',
              borderBottom: activeTab === 'manage-products' ? '3px solid var(--primary-red)' : 'none',
              color: activeTab === 'manage-products' ? 'var(--primary-red)' : 'var(--text-muted)'
            }}
            onClick={() => setActiveTab('manage-products')}
          >
            <Package size={16} style={{ display: 'inline', marginRight: '0.3rem' }} /> Products ({products.length})
          </button>

          <button
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '700',
              fontSize: '0.9rem',
              borderBottom: activeTab === 'categories' ? '3px solid var(--primary-red)' : 'none',
              color: activeTab === 'categories' ? 'var(--primary-red)' : 'var(--text-muted)'
            }}
            onClick={() => setActiveTab('categories')}
          >
            <Layers size={16} style={{ display: 'inline', marginRight: '0.3rem' }} /> Categories ({categories.length - 1})
          </button>
        </div>

        {/* Notification Feedback */}
        {msg.text && (
          <div style={{
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-sm)',
            marginBottom: '1.25rem',
            fontSize: '0.875rem',
            fontWeight: '600',
            background: msg.type === 'success' ? '#ECFDF5' : '#FEF2F2',
            color: msg.type === 'success' ? '#047857' : '#991B1B',
            border: `1px solid ${msg.type === 'success' ? '#A7F3D0' : '#FCA5A5'}`,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            {msg.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            <span>{msg.text}</span>
          </div>
        )}

        {/* Tab 1: Add New Product */}
        {activeTab === 'add-product' && (
          <form onSubmit={handleCreateProduct} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Product Title *</label>
              <input
                type="text"
                name="name"
                required
                placeholder="e.g. Modern Glass Executive Desk"
                value={productForm.name}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Category *</label>
              <select
                name="category"
                value={productForm.category}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)', background: 'white' }}
              >
                {categories.filter(c => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Price (INR ₹) *</label>
              <input
                type="number"
                name="price"
                required
                placeholder="29999"
                value={productForm.price}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Original Strikethrough Price (INR ₹)</label>
              <input
                type="number"
                name="originalPrice"
                placeholder="34999"
                value={productForm.originalPrice}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Product Image URL / Local Path</label>
              <input
                type="text"
                name="image"
                placeholder="e.g. /images/Office Table/Image 1.jpg or https://images.unsplash.com/..."
                value={productForm.image}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Description</label>
              <textarea
                name="description"
                rows={2}
                placeholder="Detailed description of table features, design, and finish..."
                value={productForm.description}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Material Specification</label>
              <input
                type="text"
                name="material"
                placeholder="e.g. Solid White Oak & Steel Legs"
                value={productForm.material}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Dimensions</label>
              <input
                type="text"
                name="dimensions"
                placeholder="e.g. 180cm x 90cm x 75cm"
                value={productForm.dimensions}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0' }}>
              <input
                type="checkbox"
                id="inStock"
                name="inStock"
                checked={productForm.inStock}
                onChange={handleProductInputChange}
                style={{ width: '18px', height: '18px', accentColor: 'var(--primary-red)' }}
              />
              <label htmlFor="inStock" style={{ fontWeight: '600', cursor: 'pointer' }}>In Stock & Available for Immediate Purchase</label>
            </div>

            <div style={{ gridColumn: 'span 2' }}>
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                <Plus size={18} /> Publish New Product to Store
              </button>
            </div>
          </form>
        )}

        {/* Tab 2: Manage Products */}
        {activeTab === 'manage-products' && (
          <div style={{ maxHeight: '55vh', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-surface)', textAlign: 'left', borderBottom: '2px solid var(--border-medium)' }}>
                  <th style={{ padding: '0.75rem' }}>Image</th>
                  <th style={{ padding: '0.75rem' }}>Product Name</th>
                  <th style={{ padding: '0.75rem' }}>Category</th>
                  <th style={{ padding: '0.75rem' }}>Price</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '0.5rem' }}>
                      <img src={p.image} alt={p.name} style={{ width: '45px', height: '45px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                    </td>
                    <td style={{ padding: '0.5rem', fontWeight: '700' }}>{p.name}</td>
                    <td style={{ padding: '0.5rem' }}>
                      <span style={{ background: 'var(--primary-red-subtle)', color: 'var(--primary-red)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: '700' }}>
                        {p.category}
                      </span>
                    </td>
                    <td style={{ padding: '0.5rem', fontWeight: '700', color: 'var(--primary-red)' }}>{formatCurrency(p.price)}</td>
                    <td style={{ padding: '0.5rem', textAlign: 'right' }}>
                      <button
                        onClick={() => onDeleteProduct(p.id)}
                        style={{ color: '#EF4444', padding: '0.4rem', borderRadius: 'var(--radius-sm)', background: '#FEF2F2' }}
                        title="Delete Product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Create & Manage Categories */}
        {activeTab === 'categories' && (
          <div>
            <form onSubmit={handleCreateCategory} style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
              <input
                type="text"
                placeholder="Enter new Category Name (e.g. Executive Desk, Console Table)..."
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                style={{ flex: 1, padding: '0.7rem 1rem', borderRadius: 'var(--radius-md)', border: '1.5px solid var(--border-medium)' }}
              />
              <button type="submit" className="btn-primary">
                <Plus size={18} /> Add Category
              </button>
            </form>

            <h4 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem' }}>Active Categories:</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              {categories.filter(c => c.id !== 'all').map((cat) => (
                <div
                  key={cat.id}
                  style={{
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-medium)',
                    padding: '0.6rem 1.25rem',
                    borderRadius: 'var(--radius-full)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontWeight: '600'
                  }}
                >
                  <Layers size={16} style={{ color: 'var(--primary-red)' }} />
                  <span>{cat.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
