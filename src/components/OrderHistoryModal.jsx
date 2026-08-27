import React from 'react';
import { X, Package, Clock, CheckCircle } from 'lucide-react';

export default function OrderHistoryModal({ isOpen, onClose, orders }) {
  if (!isOpen) return null;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px', padding: '2rem' }}>
        <button className="close-modal-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div style={{ background: 'var(--primary-red-light)', color: 'var(--primary-red)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
            <Package size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: '800' }}>Your Order History</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Track past table purchases and payment receipts</p>
          </div>
        </div>

        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--text-muted)' }}>
            <Clock size={40} style={{ opacity: 0.3, margin: '0 auto 1rem', color: 'var(--primary-red)' }} />
            <p style={{ fontWeight: '600' }}>No past orders found</p>
            <p style={{ fontSize: '0.85rem' }}>When you complete checkout via Razorpay, your order will appear here.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '60vh', overflowY: 'auto' }}>
            {orders.map((order) => (
              <div key={order.id} style={{ border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)', padding: '1.25rem', background: 'var(--bg-main)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border-light)' }}>
                  <div>
                    <span style={{ fontWeight: '800', color: 'var(--text-heading)' }}>Order #{order.id}</span>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {new Date(order.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </div>
                  </div>

                  <span style={{ background: '#ECFDF5', color: '#047857', padding: '0.25rem 0.75rem', borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                    <CheckCircle size={14} /> Paid ({order.payment_id ? order.payment_id.slice(0, 12) + '...' : 'Razorpay'})
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  {order.items.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                      <span>{item.quantity}x {item.name}</span>
                      <span style={{ fontWeight: '600' }}>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px dashed var(--border-medium)', fontWeight: '800' }}>
                  <span>Total Amount Paid:</span>
                  <span style={{ color: 'var(--primary-red)', fontSize: '1.1rem' }}>{formatCurrency(order.amount)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
