import { createContext, useContext, useMemo, useState, useEffect } from 'react';
import { X, CheckCircle, AlertTriangle, Info, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ToastContext = createContext(null);

const icons = {
  success: <CheckCircle size={18} className="text-success" />,
  error: <AlertCircle size={18} className="text-accent" />,
  warning: <AlertTriangle size={18} className="text-warning" />,
  info: <Info size={18} className="text-info" />,
  loading: <Loader2 size={18} className="text-secondary animate-spin" />
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = (id) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  };

  const value = useMemo(() => ({
    notify: (message, type = 'info', duration = 4000) => {
      const id = crypto.randomUUID();
      setToasts((items) => [...items, { id, message, type, duration }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    remove: removeToast
  }), []);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 bottom-4 md:bottom-auto md:top-4 z-[9999] flex w-[calc(100%-2rem)] sm:w-[380px] flex-col gap-3 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
              className="pointer-events-auto overflow-hidden bg-panel border border-line shadow-2xl rounded-xl flex flex-col"
            >
              <div className="flex items-start gap-3 p-4">
                <div className="flex-shrink-0 mt-0.5">{icons[toast.type] || icons.info}</div>
                <div className="flex-1 text-sm font-medium text-primary">
                  {toast.message}
                </div>
                <button 
                  onClick={() => removeToast(toast.id)}
                  className="flex-shrink-0 text-secondary hover:text-primary transition-colors p-0.5 rounded-md hover:bg-surface"
                >
                  <X size={16} />
                </button>
              </div>
              
              {toast.duration > 0 && (
                <div className="h-1 bg-surface w-full">
                  <motion.div 
                    initial={{ width: '100%' }}
                    animate={{ width: '0%' }}
                    transition={{ duration: toast.duration / 1000, ease: "linear" }}
                    className={`h-full ${
                      toast.type === 'success' ? 'bg-success' :
                      toast.type === 'error' ? 'bg-accent' :
                      toast.type === 'warning' ? 'bg-warning' : 'bg-info'
                    }`}
                  />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
