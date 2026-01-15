
import React, { useState, useEffect, useCallback } from 'react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

let toastListeners: ((toast: Toast) => void)[] = [];

export const toast = {
  success: (msg: string) => notify(msg, 'success'),
  error: (msg: string) => notify(msg, 'error'),
  info: (msg: string) => notify(msg, 'info'),
};

const notify = (message: string, type: ToastType) => {
  const id = Math.random().toString(36);
  toastListeners.forEach(l => l({ id, message, type }));
};

export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const listener = (newToast: Toast) => {
      setToasts(prev => [...prev, newToast]);
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== newToast.id));
      }, 3000);
    };
    toastListeners.push(listener);
    return () => {
      toastListeners = toastListeners.filter(l => l !== listener);
    };
  }, []);

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div 
          key={t.id}
          className={`px-4 py-3 rounded-xl shadow-lg border text-white font-medium flex items-center gap-3 animate-in slide-in-from-right duration-300 pointer-events-auto ${
            t.type === 'success' ? 'bg-green-600 border-green-700' :
            t.type === 'error' ? 'bg-red-600 border-red-700' :
            'bg-slate-800 border-slate-900'
          }`}
        >
          <i className={`fas ${
            t.type === 'success' ? 'fa-check-circle' :
            t.type === 'error' ? 'fa-exclamation-circle' :
            'fa-info-circle'
          }`}></i>
          {t.message}
        </div>
      ))}
    </div>
  );
};
