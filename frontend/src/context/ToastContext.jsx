import { createContext, useCallback, useContext, useMemo, useState } from 'react';

import ToastViewport from '../components/feedback/ToastViewport';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((payload) => {
    const id = crypto.randomUUID();
    const toast = {
      id,
      variant: payload.variant || 'success',
      title: payload.title || 'Success',
      message: payload.message || ''
    };

    setToasts((current) => [...current, toast]);
    window.setTimeout(() => removeToast(id), 3500);
  }, [removeToast]);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
