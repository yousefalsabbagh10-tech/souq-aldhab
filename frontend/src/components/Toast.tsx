import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useToastStore } from '../store/useToastStore';
import type { ToastType } from '../store/useToastStore';

import { v } from '../lib/utils';

const icons: Record<ToastType, React.FC<{ className?: string }>> = {
  success: CheckCircleIcon,
  error: XCircleIcon,
  warning: ExclamationTriangleIcon,
  info: InformationCircleIcon,
};

const colors: Record<ToastType, { bg: string; border: string; icon: string; text: string }> = {
  success: { bg: 'emerald-bg', border: 'emerald', icon: 'emerald', text: 'emerald' },
  error: { bg: 'red-bg', border: 'red', icon: 'red', text: 'red' },
  warning: { bg: 'amber-bg', border: 'amber', icon: 'amber', text: 'amber' },
  info: { bg: 'gold-glow', border: 'gold', icon: 'gold', text: 'gold' },
};

const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  return (
    <div className="fixed top-6 left-6 z-[9999] flex flex-col gap-3 max-w-sm w-full pointer-events-none" dir="rtl">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const Icon = icons[toast.type];
          const color = colors[toast.type];

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: -80, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -80, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="pointer-events-auto rounded-2xl border backdrop-blur-xl shadow-2xl overflow-hidden"
              style={{
                backgroundColor: v('bg-card'),
                borderColor: v(color.border),
                boxShadow: `0 0 0 1px ${v(color.bg)}, 0 20px 40px rgba(0,0,0,0.3)`,
              }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-[2px]"
                style={{ backgroundColor: v(color.border) }}
              />
              <div className="flex items-start gap-3 p-4">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: v(color.bg) }}
                >
                  <Icon className="w-5 h-5" style={{ color: v(color.icon) }} />
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <div className="text-sm font-black tracking-tight" style={{ color: v('text-primary') }}>
                    {toast.title}
                  </div>
                  {toast.message && (
                    <p className="text-xs font-medium mt-1 leading-relaxed" style={{ color: v('text-secondary') }}>
                      {toast.message}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="p-1 rounded-lg transition-colors shrink-0"
                  style={{ color: v('text-muted') }}
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;
