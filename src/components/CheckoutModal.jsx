import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  user,
  onOrderSuccess
}) {
  const [formData, setFormData] = useState({
    name: user?.email ? user.email.split('@')[0] : '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    pincode: ''
  });

  const [loading, setLoading] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [lastOrderId, setLastOrderId] = useState('');

  if (!isOpen) return null;

  const totalAmount = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.address) {
      alert('Please fill in your name, email, and shipping address.');
      return;
    }

    setLoading(true);

    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);

    // If Razorpay SDK is loaded and key is valid, invoke Razorpay Checkout
    if (window.Razorpay && razorpayKey && !razorpayKey.includes('YourRazorpayKeyHere')) {
      const options = {
        key: razorpayKey,
        amount: totalAmount * 100, // amount in paise
        currency: 'INR',
        name: 'Furniq Furniture Store',
        description: `Order #${orderId} - ${cartItems.length} items`,
        image: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23DC2626"><path d="M4 18v3h2v-3h12v3h2v-3h1a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h1zM4 5h16v2H4z"/></svg>',
        handler: function (response) {
          setLoading(false);
          setLastOrderId(orderId);
          setOrderComplete(true);
          onOrderSuccess({
            id: orderId,
            payment_id: response.razorpay_payment_id,
            amount: totalAmount,
            items: cartItems,
            shipping: formData,
            date: new Date().toISOString()
          });
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#DC2626'
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } else {
      // Test Mode Simulation when Razorpay key is not yet configured
      setTimeout(() => {
        setLoading(false);
        setLastOrderId(orderId);
        setOrderComplete(true);
        onOrderSuccess({
          id: orderId,
          payment_id: 'pay_test_' + Math.floor(Math.random() * 10000000),
          amount: totalAmount,
          items: cartItems,
          shipping: formData,
          date: new Date().toISOString()
        });
      }, 1200);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px', padding: '2rem' }}>
        <button className="close-modal-btn" onClick={onClose}>
          <X size={20} />
        </button>

        {orderComplete ? (
          <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
            <CheckCircle2 size={64} style={{ color: '#059669', margin: '0 auto 1rem' }} />
            <h2 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem' }}>Order Placed Successfully!</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Thank you for shopping with Furniq. Your Order ID is <strong style={{ color: 'var(--primary-red)' }}>{lastOrderId}</strong>.
            </p>
            <div style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: 'var(--radius-md)', textAlign: 'left', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <div><strong>Deliver to:</strong> {formData.name}</div>
              <div><strong>Address:</strong> {formData.address}, {formData.city} - {formData.pincode}</div>
              <div><strong>Total Paid:</strong> {formatCurrency(totalAmount)}</div>
            </div>
            <button
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={onClose}
            >
              Back to Store
            </button>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{ background: 'var(--primary-red-light)', color: 'var(--primary-red)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
                <CreditCard size={24} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: '800' }}>Checkout & Payment</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Secured by Razorpay Payment Gateway</p>
              </div>
            </div>

            {/* Order Summary banner */}
            <div style={{ background: 'var(--primary-red-subtle)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Order Total ({cartItems.length} items)</span>
                <div style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--primary-red)' }}>{formatCurrency(totalAmount)}</div>
              </div>
              <span style={{ fontSize: '0.75rem', background: 'var(--primary-red)', color: 'white', padding: '0.25rem 0.6rem', borderRadius: 'var(--radius-full)', fontWeight: '600' }}>
                Insured Shipping
              </span>
            </div>

            <form onSubmit={handlePayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Full Name *</label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Rajesh Kumar"
                  value={formData.name}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '0.7rem 1rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    required
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '0.7rem 1rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="+91 9876543210"
                    value={formData.phone}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '0.7rem 1rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
                  />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Shipping Address *</label>
                <textarea
                  name="address"
                  required
                  rows={2}
                  placeholder="Suite / Floor / Street Address..."
                  value={formData.address}
                  onChange={handleInputChange}
                  style={{ width: '100%', padding: '0.7rem 1rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>City *</label>
                  <input
                    type="text"
                    name="city"
                    required
                    placeholder="e.g. Bangalore"
                    value={formData.city}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '0.7rem 1rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', display: 'block', marginBottom: '0.25rem' }}>Pincode *</label>
                  <input
                    type="text"
                    name="pincode"
                    required
                    placeholder="560001"
                    value={formData.pincode}
                    onChange={handleInputChange}
                    style={{ width: '100%', padding: '0.7rem 1rem', borderRadius: 'var(--radius-sm)', border: '1.5px solid var(--border-medium)' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={loading}
                style={{ width: '100%', marginTop: '1rem', justifyContent: 'center', opacity: loading ? 0.7 : 1 }}
              >
                <Lock size={18} /> {loading ? 'Processing Payment...' : `Pay ${formatCurrency(totalAmount)} via Razorpay`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
