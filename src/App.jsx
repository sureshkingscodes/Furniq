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
import NotificationToast from './components/NotificationToast';
import Footer from './components/Footer';

import { INITIAL_PRODUCTS } from './data/initialProducts';
import { supabase, isSupabaseConfigured } from './lib/supabase';

export default function App() {
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Cart state persisted in localStorage
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('furniq_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // User Auth & Orders state
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('furniq_user');
    return savedUser ? JSON.parse(savedUser) : null;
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
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Save cart to local storage
  useEffect(() => {
    localStorage.setItem('furniq_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // Save orders to local storage
  useEffect(() => {
    localStorage.setItem('furniq_orders', JSON.stringify(orders));
  }, [orders]);

  // Sync Supabase data & Auth session if configured
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      // Check current session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser(session.user);
          localStorage.setItem('furniq_user', JSON.stringify(session.user));
        }
      });

      // Listen for auth state changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser(session.user);
          localStorage.setItem('furniq_user', JSON.stringify(session.user));
        } else {
          setUser(null);
          localStorage.removeItem('furniq_user');
        }
      });

      // Attempt fetching products from Supabase database
      const fetchSupabaseProducts = async () => {
        const { data, error } = await supabase.from('products').select('*');
        if (!error && data && data.length > 0) {
          setProducts(data);
        }
      };
      fetchSupabaseProducts();

      return () => subscription.unsubscribe();
    }
  }, []);

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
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

  // Checkout Success Handler
  const handleOrderSuccess = async (orderData) => {
    setOrders((prev) => [orderData, ...prev]);
    setCartItems([]);
    setIsCartOpen(false);

    // Save to Supabase orders table if configured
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
    localStorage.removeItem('furniq_user');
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
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Hero Spotlight */}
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
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={(authedUser) => {
          setUser(authedUser);
          localStorage.setItem('furniq_user', JSON.stringify(authedUser));
          addToast(`Welcome ${authedUser.email || 'User'}!`);
        }}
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
