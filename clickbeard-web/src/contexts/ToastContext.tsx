import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';

type ToastType = 'ok' | 'err' | 'warn' | 'info';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextData {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextData>({} as ToastContextData);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((message: string, type: ToastType = 'ok') => {
    const id = nextId++;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts(t => t.map(toast => toast.id === id ? { ...toast, removing: true } as any : toast));
      setTimeout(() => {
        setToasts(t => t.filter(toast => toast.id !== id));
      }, 250);
    }, 3200);
  }, []);

  const icons: Record<ToastType, string> = {
    ok: 'fa-circle-check',
    err: 'fa-circle-xmark',
    warn: 'fa-triangle-exclamation',
    info: 'fa-circle-info'
  };

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div id="toasts">
        {toasts.map(t => (
          <div key={t.id} className={`toast t-${t.type}${(t as any).removing ? ' out' : ''}`}>
            <i className={`fa-solid ${icons[t.type]}`}></i>
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}
