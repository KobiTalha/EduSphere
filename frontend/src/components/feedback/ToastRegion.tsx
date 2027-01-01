'use client';

import { Check, X } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';

export function ToastRegion() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="toast-region" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div className="toast" role="status" key={toast.id}>
          <span className="toast-check">
            <Check size={15} />
          </span>
          <span>{toast.message}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => dismiss(toast.id)}
          >
            <X size={15} />
          </button>
        </div>
      ))}
    </div>
  );
}
