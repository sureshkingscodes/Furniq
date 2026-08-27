import React, { useState } from 'react';
import {
  X, Plus, Package, Layers, Trash2, ShieldCheck, CheckCircle2, AlertCircle,
  TrendingUp, DollarSign, Tag, ShoppingBag, PieChart, ArrowUpRight, Percent, PercentSquare
} from 'lucide-react';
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
  const [activeTab, setActiveTab] = useState('analytics');

  // New Product Form State
  const [productForm, setProductForm] = useState({
    name: '',
    category: categories[1]?.name || 'Client Table',
    price: '',
    originalPrice: '',
    purchasePrice: '',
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  // ----------------------------------------------------
  // Financial Analytics Calculations
  // ----------------------------------------------------
  // 1. Calculate sales from actual customer orders if present, or sample sales metrics
  let totalSalesRevenue = 0;
  let totalPurchaseCost = 0;
  let totalDiscountsGiven = 0;
  let totalItemsSold = 0;

  // Map product sales count
  const productSalesMap = {};
  products.forEach(p => {
    productSalesMap[p.id] = {
      product: p,
      unitsSold: 0,
      totalRevenue: 0,
      totalCost: 0,
      totalDiscount: 0
    };
  });

  if (orders && orders.length > 0) {
    orders.forEach(order => {
      totalSalesRevenue += order.amount || 0;
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach(item => {
          totalItemsSold += item.quantity || 1;
          const matchedProd = products.find(p => p.id === item.id) || item;
          const cost = matchedProd.purchasePrice || (item.price * 0.65);
          const origPrice = matchedProd.originalPrice || (item.price * 1.15);
          const discount = (origPrice - item.price) * item.quantity;

          totalPurchaseCost += cost * item.quantity;
          totalDiscountsGiven += discount > 0 ? discount : 0;

          if (productSalesMap[item.id]) {
            productSalesMap[item.id].unitsSold += item.quantity;
            productSalesMap[item.id].totalRevenue += item.price * item.quantity;
            productSalesMap[item.id].totalCost += cost * item.quantity;
            productSalesMap[item.id].totalDiscount += discount > 0 ? discount : 0;
          }
        });
      }
    });
  } else {
    // Demo baseline analytics projection when no live orders exist yet
    products.forEach((p, idx) => {
      const demoSold = (idx % 3 === 0 ? 4 : idx % 2 === 0 ? 2 : 1) + 1;
      const cost = p.purchasePrice || (p.price * 0.65);
      const origPrice = p.originalPrice || (p.price * 1.15);
      const discount = (origPrice - p.price) * demoSold;

      totalItemsSold += demoSold;
      totalSalesRevenue += p.price * demoSold;
      totalPurchaseCost += cost * demoSold;
      totalDiscountsGiven += discount > 0 ? discount : 0;

      if (productSalesMap[p.id]) {
        productSalesMap[p.id].unitsSold = demoSold;
        productSalesMap[p.id].totalRevenue = p.price * demoSold;
        productSalesMap[p.id].totalCost = cost * demoSold;
        productSalesMap[p.id].totalDiscount = discount > 0 ? discount : 0;
      }
    });
  }

  const netProfit = totalSalesRevenue - totalPurchaseCost;
  const profitMarginPercent = totalSalesRevenue > 0
    ? ((netProfit / totalSalesRevenue) * 100).toFixed(1)
    : 0;

  // Form Handlers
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

    const priceNum = parseFloat(productForm.price);
    const newProduct = {
      id: 'prod-' + Date.now(),
      name: productForm.name,
      category: productForm.category,
      price: priceNum,
      originalPrice: productForm.originalPrice ? parseFloat(productForm.originalPrice) : Math.round(priceNum * 1.18),
      purchasePrice: productForm.purchasePrice ? parseFloat(productForm.purchasePrice) : Math.round(priceNum * 0.65),
      rating: 5.0,
      reviews: 1,
      image: productForm.image || '/images/Client Table/Image 1.jpg',
      description: productForm.description || 'Premium engineered table crafted with precision materials.',
      material: productForm.material || 'Solid Wood & Steel',
      dimensions: productForm.dimensions || '150cm x 80cm x 75cm',
      inStock: productForm.inStock
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from('products').insert([newProduct]);
    }

    onAddProduct(newProduct);
    setMsg({ text: `Product "${newProduct.name}" created successfully!`, type: 'success' });
    setProductForm({
      name: '',
      category: categories[1]?.name || 'Client Table',
      price: '',
      originalPrice: '',
      purchasePrice: '',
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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '980px', padding: '2rem' }}>
        <button className="close-modal-btn" onClick={onClose} aria-label="Close admin modal">
          <X size={20} />
        </button>

        {/* Admin Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyBetween: 'space-between', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'var(--primary-red)', color: 'white', padding: '0.6rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-red)' }}>
              <ShieldCheck size={26} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: '800' }}>Furniq Store Admin Dashboard</h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Sales Revenue, Purchase Costs, Profit Margins, Discounts & Catalog Controls</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1.5px solid var(--border-medium)', marginBottom: '1.5rem', overflowX: 'auto' }}>
          <button
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '700',
              fontSize: '0.9rem',
              borderBottom: activeTab === 'analytics' ? '3px solid var(--primary-red)' : 'none',
              color: activeTab === 'analytics' ? 'var(--primary-red)' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
            onClick={() => setActiveTab('analytics')}
          >
            <TrendingUp size={16} /> Sales & Profit Analytics
          </button>

          <button
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '700',
              fontSize: '0.9rem',
              borderBottom: activeTab === 'add-product' ? '3px solid var(--primary-red)' : 'none',
              color: activeTab === 'add-product' ? 'var(--primary-red)' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
            onClick={() => setActiveTab('add-product')}
          >
            <Plus size={16} /> Add Product
          </button>

          <button
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '700',
              fontSize: '0.9rem',
              borderBottom: activeTab === 'manage-products' ? '3px solid var(--primary-red)' : 'none',
              color: activeTab === 'manage-products' ? 'var(--primary-red)' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
            onClick={() => setActiveTab('manage-products')}
          >
            <Package size={16} /> Inventory ({products.length})
          </button>

          <button
            style={{
              padding: '0.75rem 1.25rem',
              fontWeight: '700',
              fontSize: '0.9rem',
              borderBottom: activeTab === 'categories' ? '3px solid var(--primary-red)' : 'none',
              color: activeTab === 'categories' ? 'var(--primary-red)' : 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}
            onClick={() => setActiveTab('categories')}
          >
            <Layers size={16} /> Categories ({categories.length - 1})
          </button>
        </div>

        {/* Feedback Message */}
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

        {/* Tab 1: Sales, Purchase, Profit & Discount Analytics */}
        {activeTab === 'analytics' && (
          <div>
            {/* KPI Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
              {/* Gross Revenue */}
              <div style={{ background: 'var(--bg-main)', border: '1.5px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.25rem', boxShadow: 'var(--shadow-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <span>Gross Sales Revenue</span>
                  <DollarSign size={18} style={{ color: 'var(--primary-red)' }} />
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                  {formatCurrency(totalSalesRevenue)}
                </div>
                <span style={{ fontSize: '0.75rem', color: '#059669', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '0.2rem', marginTop: '0.4rem' }}>
                  <ArrowUpRight size={14} /> {totalItemsSold} Items Sold Total
                </span>
              </div>

              {/* Purchase Cost (COGS) */}
              <div style={{ background: 'var(--bg-main)', border: '1.5px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.25rem', boxShadow: 'var(--shadow-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <span>Purchase & Wholesale Cost</span>
                  <ShoppingBag size={18} style={{ color: '#2563EB' }} />
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: 'var(--text-heading)' }}>
                  {formatCurrency(totalPurchaseCost)}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem', display: 'block' }}>
                  Cost of Goods Sold (COGS)
                </span>
              </div>

              {/* Discounts Provided */}
              <div style={{ background: 'var(--bg-main)', border: '1.5px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.25rem', boxShadow: 'var(--shadow-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  <span>Discounts Given</span>
                  <Tag size={18} style={{ color: '#D97706' }} />
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#D97706' }}>
                  {formatCurrency(totalDiscountsGiven)}
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.4rem', display: 'block' }}>
                  Customer Savings Off List Price
                </span>
              </div>

              {/* Net Profit & Margin */}
              <div style={{ background: '#ECFDF5', border: '1.5px solid #A7F3D0', borderRadius: 'var(--radius-md)', padding: '1.25rem', boxShadow: 'var(--shadow-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#047857', fontSize: '0.85rem', marginBottom: '0.5rem', fontWeight: '700' }}>
                  <span>Net Profit</span>
                  <TrendingUp size={18} style={{ color: '#047857' }} />
                </div>
                <div style={{ fontSize: '1.6rem', fontWeight: '800', color: '#047857' }}>
                  {formatCurrency(netProfit)}
                </div>
                <span style={{ fontSize: '0.8rem', background: '#D1FAE5', color: '#065F46', padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-full)', fontWeight: '800', marginTop: '0.4rem', display: 'inline-block' }}>
                  {profitMarginPercent}% Net Profit Margin
                </span>
              </div>
            </div>

            {/* Product Sales & Profit Breakdown Table */}
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <PieChart size={18} style={{ color: 'var(--primary-red)' }} /> Product-Level Sales, Purchase & Profit Breakdown
            </h3>

            <div style={{ maxHeight: '42vh', overflowY: 'auto', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-surface)', textAlign: 'left', borderBottom: '2px solid var(--border-medium)' }}>
                    <th style={{ padding: '0.75rem' }}>Product Name</th>
                    <th style={{ padding: '0.75rem' }}>Category</th>
                    <th style={{ padding: '0.75rem', textAlign: 'center' }}>Units Sold</th>
                    <th style={{ padding: '0.75rem' }}>Selling Price</th>
                    <th style={{ padding: '0.75rem' }}>Purchase Cost</th>
                    <th style={{ padding: '0.75rem' }}>Total Sales (₹)</th>
                    <th style={{ padding: '0.75rem' }}>Discounts (₹)</th>
                    <th style={{ padding: '0.75rem', textAlign: 'right' }}>Net Profit (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(productSalesMap).map(({ product: p, unitsSold, totalRevenue, totalCost, totalDiscount }) => {
                    const prodProfit = totalRevenue - totalCost;
                    const marginPct = totalRevenue > 0 ? ((prodProfit / totalRevenue) * 100).toFixed(0) : 0;

                    return (
                      <tr key={p.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '0.65rem', fontWeight: '700' }}>{p.name}</td>
                        <td style={{ padding: '0.65rem' }}>
                          <span style={{ background: 'var(--primary-red-subtle)', color: 'var(--primary-red)', padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: '700' }}>
                            {p.category}
                          </span>
                        </td>
                        <td style={{ padding: '0.65rem', textAlign: 'center', fontWeight: '700' }}>{unitsSold}</td>
                        <td style={{ padding: '0.65rem', fontWeight: '600' }}>{formatCurrency(p.price)}</td>
                        <td style={{ padding: '0.65rem', color: 'var(--text-muted)' }}>{formatCurrency(p.purchasePrice || p.price * 0.65)}</td>
                        <td style={{ padding: '0.65rem', fontWeight: '700', color: 'var(--text-heading)' }}>{formatCurrency(totalRevenue)}</td>
                        <td style={{ padding: '0.65rem', color: '#D97706', fontWeight: '600' }}>{formatCurrency(totalDiscount)}</td>
                        <td style={{ padding: '0.65rem', textAlign: 'right', fontWeight: '800', color: '#047857' }}>
                          {formatCurrency(prodProfit)}
                          <span style={{ fontSize: '0.75rem', color: '#059669', display: 'block', fontWeight: '600' }}>({marginPct}% margin)</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Add New Product */}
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
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Selling Price (INR ₹) *</label>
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
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Wholesale Purchase Price / COGS (INR ₹) *</label>
              <input
                type="number"
                name="purchasePrice"
                placeholder="18000 (Cost price for profit analytics)"
                value={productForm.purchasePrice}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Original List Price (For Discount calculation)</label>
              <input
                type="number"
                name="originalPrice"
                placeholder="34999"
                value={productForm.originalPrice}
                onChange={handleProductInputChange}
                style={{ width: '100%', padding: '0.65rem 0.85rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Product Image URL / Local Path</label>
              <input
                type="text"
                name="image"
                placeholder="e.g. /images/Office Table/Image 1.jpg"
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

        {/* Tab 3: Manage Inventory */}
        {activeTab === 'manage-products' && (
          <div style={{ maxHeight: '55vh', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-surface)', textAlign: 'left', borderBottom: '2px solid var(--border-medium)' }}>
                  <th style={{ padding: '0.75rem' }}>Image</th>
                  <th style={{ padding: '0.75rem' }}>Product Name</th>
                  <th style={{ padding: '0.75rem' }}>Category</th>
                  <th style={{ padding: '0.75rem' }}>Retail Price</th>
                  <th style={{ padding: '0.75rem' }}>Purchase Cost</th>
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
                    <td style={{ padding: '0.5rem', color: 'var(--text-muted)' }}>{formatCurrency(p.purchasePrice || p.price * 0.65)}</td>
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

        {/* Tab 4: Manage Categories */}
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
