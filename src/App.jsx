import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import CategoryFilter from './components/CategoryFilter';
import ProductGrid from './components/ProductGrid';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import AuthModal from './components/AuthModal';
import OrderHistoryModal from './components/OrderHistoryModal';
import AdminDashboard from './components/AdminDashboard';
import NotificationToast from './components/NotificationToast';
import Footer from './components/Footer';

import { INITIAL_PRODUCTS, CATEGORIES as DEFAULT_CATEGORIES } from './data/initialProducts';
import { supabase, isSupabaseConfigured } from './lib/supabase';

export default function App() {
  // Categories state (allows admins to add new categories at runtime)
  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('furniq_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  // Products state (allows admins to add new products at runtime)
  const [products, setProducts] = useState(() => {
    const saved = localStorage.getItem('furniq_products');
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Cart state
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('furniq_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // User & Admin session
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('furniq_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem('furniq_is_admin') === 'true';
  });

  const [orders, setOrders] = useState(() => {
    const savedOrders = localStorage.getItem('furniq_orders');
    return savedOrders ? JSON.parse(savedOrders) : [];
  });

  // Modals visibility
  const [activeModalProduct, setActiveModalProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authModalAdminMode, setAuthModalAdminMode] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Save state updates to local storage
  useEffect(() => {
    localStorage.setItem('furniq_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('furniq_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('furniq_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('furniq_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('furniq_is_admin', isAdmin ? 'true' : 'false');
  }, [isAdmin]);

  // Sync Supabase database & Auth session if configured
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
          localStorage.setItem('furniq_user', JSON.stringify(session.user));
        }
      });

      const fetchSupabaseData = async () => {
        const { data: catData } = await supabase.from('categories').select('*');
        if (catData && catData.length > 0) {
          const formatted = [
            { id: 'all', name: 'All Collections' },
            ...catData.map(c => ({ id: c.slug || c.name, name: c.name }))
          ];
          setCategories(formatted);
        }

        const { data: prodData } = await supabase.from('products').select('*');
        if (prodData && prodData.length > 0) {
          setProducts(prodData);
        }
      };

      fetchSupabaseData();
    }
  }, []);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Category & Product creation handlers (Admin)
  const handleAddCategory = (newCategoryObj) => {
    setCategories((prev) => [...prev, newCategoryObj]);
    addToast(`Category "${newCategoryObj.name}" created!`);
  };

  const handleAddProduct = (newProduct) => {
    setProducts((prev) => [newProduct, ...prev]);
    addToast(`Product "${newProduct.name}" created & published!`);
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (isSupabaseConfigured && supabase) {
        await supabase.from('products').delete().eq('id', productId);
      }
      addToast('Product deleted from store', 'info');
    }
  };

  // Cart operations
  const handleAddToCart = (product, quantity = 1) => {
    setCartItems((prevItems) => {
      const existing = prevItems.find((item) => item.id === product.id);
      if (existing) {
        return prevItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevItems, { ...product, quantity }];
    });
    addToast(`Added "${product.name}" to cart`);
  };

  const handleUpdateQuantity = (productId, newQty) => {
    if (newQty <= 0) {
      handleRemoveFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity: newQty } : item))
    );
  };

  const handleRemoveFromCart = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId));
    addToast('Item removed from cart', 'info');
  };

  // Order Success Handler
  const handleOrderSuccess = async (orderData) => {
    setOrders((prev) => [orderData, ...prev]);
    setCartItems([]);
    setIsCartOpen(false);

    if (isSupabaseConfigured && supabase && user) {
      await supabase.from('orders').insert([
        {
          user_id: user.id,
          total_amount: orderData.amount,
          payment_id: orderData.payment_id,
          shipping_address: orderData.shipping,
          payment_status: 'PAID'
        }
      ]);
    }
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('furniq_user');
    localStorage.removeItem('furniq_is_admin');
    addToast('Signed out successfully', 'info');
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="app-container">
      {/* Header Bar */}
      <Header
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        user={user}
        isAdmin={isAdmin}
        onOpenAdmin={() => {
          if (isAdmin) {
            setIsAdminOpen(true);
          } else {
            setAuthModalAdminMode(true);
            setIsAuthOpen(true);
          }
        }}
        onOpenAuth={() => {
          setAuthModalAdminMode(false);
          setIsAuthOpen(true);
        }}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Hero Banner */}
      <HeroSection
        onShopNowClick={() => {
          const el = document.getElementById('categories-section');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Main Catalog View */}
      <main>
        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          products={products}
        />

        <ProductGrid
          products={products}
          selectedCategory={selectedCategory}
          searchTerm={searchTerm}
          onQuickView={(product) => setActiveModalProduct(product)}
          onAddToCart={handleAddToCart}
        />
      </main>

      {/* Modals & Drawers */}
      <ProductModal
        product={activeModalProduct}
        onClose={() => setActiveModalProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        user={user}
        onOrderSuccess={handleOrderSuccess}
      />

      <AuthModal
        isOpen={isAuthOpen}
        initialAdminMode={authModalAdminMode}
        onClose={() => {
          setIsAuthOpen(false);
          setAuthModalAdminMode(false);
        }}
        onAuthSuccess={(authedUser) => {
          setUser(authedUser);
          localStorage.setItem('furniq_user', JSON.stringify(authedUser));
          addToast(`Welcome ${authedUser.email || 'User'}!`);
        }}
        onAdminAuthSuccess={(adminUser) => {
          setUser(adminUser);
          setIsAdmin(true);
          setIsAdminOpen(true);
          addToast('Welcome Admin! Admin Dashboard Access Granted.');
        }}
      />

      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
        categories={categories}
        onAddCategory={handleAddCategory}
        products={products}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
        orders={orders}
      />

      <OrderHistoryModal
        isOpen={isOrdersOpen}
        onClose={() => setIsOrdersOpen(false)}
        orders={orders}
      />

      {/* Toast Feedback */}
      <NotificationToast toasts={toasts} />

      {/* Footer */}
      <Footer />
    </div>
  );
}
