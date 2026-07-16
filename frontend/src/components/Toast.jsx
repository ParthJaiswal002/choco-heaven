import React from 'react';
import { useApp } from '../context/AppContext.jsx';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const Toast = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            {toast.type === 'success' && <CheckCircle size={20} color="var(--success)" />}
            {toast.type === 'error' && <AlertCircle size={20} color="var(--error)" />}
            {toast.type === 'info' && <Info size={20} color="var(--accent-gold)" />}
          </div>
          <div style={{ flexGrow: 1, fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>
            {toast.message}
          </div>
          <button onClick={() => removeToast(toast.id)} style={{ opacity: 0.7 }}>
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default Toast;
