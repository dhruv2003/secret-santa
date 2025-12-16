'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ========================================
   🍞 TOAST NOTIFICATION COMPONENT
   Shows popup messages for errors/success
   ======================================== */

export interface ToastProps {
  message: string;
  type: 'error' | 'success' | 'warning';
  isVisible: boolean;
  onClose: () => void;
  duration?: number;
}

export default function Toast({ 
  message, 
  type, 
  isVisible, 
  onClose, 
  duration = 5000 
}: ToastProps) {
  
  // Auto-dismiss after duration
  useEffect(() => {
    if (isVisible && duration > 0) {
      const timer = setTimeout(onClose, duration);
      return () => clearTimeout(timer);
    }
  }, [isVisible, duration, onClose]);

  const bgColors = {
    error: 'bg-red-500/95',
    success: 'bg-green-500/95',
    warning: 'bg-yellow-500/95',
  };

  const icons = {
    error: '😅',
    success: '🎉',
    warning: '👋',
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          transition={{ type: 'spring', bounce: 0.4 }}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[200] max-w-md w-[90%]"
        >
          <div 
            className={`
              ${bgColors[type]} 
              backdrop-blur-sm rounded-2xl shadow-2xl 
              px-6 py-4 flex items-start gap-4
              border border-white/20
            `}
          >
            <span className="text-3xl flex-shrink-0">{icons[type]}</span>
            <div className="flex-1">
              <p className="text-white font-medium leading-relaxed">
                {message}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-white/70 hover:text-white transition-colors text-xl flex-shrink-0"
              aria-label="Close"
            >
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
