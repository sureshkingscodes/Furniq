import React from 'react';
import { CheckCircle, Info } from 'lucide-react';

export default function NotificationToast({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          {toast.type === 'success' ? (
            <CheckCircle size={18} style={{ color: '#34D399' }} />
          ) : (
            <Info size={18} style={{ color: '#FBBF24' }} />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
