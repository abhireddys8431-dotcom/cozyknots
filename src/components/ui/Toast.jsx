import React from 'react';
import { useUiStore } from '../../store/uiStore';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Toast = ({ toast }) => {
  const removeToast = useUiStore((state) => state.removeToast);
  
  const icons = {
    success: <CheckCircle className="w-5 h-5 text-green-500" />,
    error: <AlertCircle className="w-5 h-5 text-red-500" />,
    info: <Info className="w-5 h-5 text-sage-deep dark:text-sage" />
  };

  const borderColors = {
    success: 'border-green-200 dark:border-green-900/30',
    error: 'border-red-200 dark:border-red-900/30',
    info: 'border-sage/40 dark:border-sage-deep/30'
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
      className={`flex items-center gap-3 p-4 bg-cream dark:bg-darkSurface border ${borderColors[toast.type]} rounded-2xl shadow-warm max-w-sm w-full z-50`}
    >
      <div className="flex-shrink-0">{icons[toast.type]}</div>
      <p className="flex-grow text-sm font-sans font-medium text-charcoal dark:text-cream leading-tight">
        {toast.message}
      </p>
      <button
        onClick={() => removeToast(toast.id)}
        className="flex-shrink-0 p-1 text-brown-soft hover:text-brown dark:hover:text-cream rounded-full hover:bg-ivory dark:hover:bg-darkBg transition-all cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
};

export const ToastContainer = () => {
  const toasts = useUiStore((state) => state.toasts);

  return (
    <div className="fixed bottom-6 right-6 z-55 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <Toast toast={toast} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;
