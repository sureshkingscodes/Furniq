import React from 'react';
import { ShoppingBag, Search, User, LogOut, PackageCheck, Layers, ShieldCheck } from 'lucide-react';

export default function Header({
  searchTerm,
  setSearchTerm,
  cartCount,
  onOpenCart,
  user,
  isAdmin,
  onOpenAdmin,
  onOpenAuth,
  onOpenOrders,
  onSignOut
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        {/* Brand Logo */}
        <a href="#" className="brand-logo" aria-label="Furniq Home">
          <div className="logo-badge">
            <Layers size={22} />
          </div>
          <div>
            FURN<span className="red-text">IQ</span>
          </div>
        </a>

        {/* Search Bar */}
        <div className="search-container">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Search Client Tables, Dining Tables, Office Desks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Navigation Actions */}
        <div className="nav-actions">
          {/* Admin Portal Button */}
          <button
            className="btn-outline-red"
            onClick={onOpenAdmin}
            style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: isAdmin ? 'var(--primary-red)' : 'transparent', color: isAdmin ? 'white' : 'var(--primary-red)' }}
            title="Open Store Admin Dashboard"
          >
            <ShieldCheck size={18} />
            <span>{isAdmin ? 'Admin Dashboard' : 'Admin Portal'}</span>
          </button>

          {/* User Account / Auth */}
          {user ? (
            <div className="user-menu" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <button
                className="icon-btn"
                onClick={onOpenOrders}
                title="View My Orders"
              >
                <PackageCheck size={20} />
              </button>
              <button
                className="icon-btn"
                onClick={onSignOut}
                title="Sign Out"
                style={{ color: '#EF4444' }}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button
              className="icon-btn"
              onClick={onOpenAuth}
              title="Sign In / Register"
            >
              <User size={20} />
            </button>
          )}

          {/* Cart Drawer Trigger */}
          <button
            className="icon-btn"
            onClick={onOpenCart}
            aria-label="Shopping Cart"
          >
            <ShoppingBag size={20} />
            {cartCount > 0 && <span className="badge-count">{cartCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
