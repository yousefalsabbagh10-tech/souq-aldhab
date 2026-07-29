import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';

const v = (name: string) => `var(--${name})`;

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'default';
  icon?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'تأكيد',
  cancelLabel = 'إلغاء',
  variant = 'danger',
  icon,
  onConfirm,
  onCancel,
}) => {
  const variantStyles = {
    danger: {
      iconBg: v('red-bg'),
      iconColor: v('red'),
      btnBg: v('red'),
      btnText: v('text-on-gold'),
    },
    warning: {
      iconBg: v('amber-bg'),
      iconColor: v('amber'),
      btnBg: v('amber'),
      btnText: v('text-on-gold'),
    },
    default: {
      iconBg: v('gold-glow'),
      iconColor: v('gold'),
      btnBg: v('gold'),
      btnText: v('text-on-gold'),
    },
  };

  const style = variantStyles[variant];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4" dir="rtl">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 backdrop-blur-sm"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative z-10 w-full max-w-md rounded-3xl border overflow-hidden shadow-2xl"
            style={{
              backgroundColor: v('bg-card'),
              borderColor: v('border'),
              boxShadow: `0 25px 50px rgba(0,0,0,0.4)`,
            }}
          >
            {/* Close button */}
            <button
              onClick={onCancel}
              className="absolute top-4 left-4 p-1.5 rounded-lg transition-colors z-10"
              style={{ color: v('text-muted') }}
            >
              <XMarkIcon className="w-5 h-5" />
            </button>

            <div className="p-8 text-center space-y-6">
              {/* Icon */}
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto"
                style={{ backgroundColor: style.iconBg }}
              >
                {icon || <ExclamationTriangleIcon className="w-8 h-8" style={{ color: style.iconColor }} />}
              </div>

              {/* Text */}
              <div className="space-y-2">
                <h3 className="text-xl font-black tracking-tight" style={{ color: v('text-primary') }}>
                  {title}
                </h3>
                <p className="text-sm font-medium leading-relaxed" style={{ color: v('text-secondary') }}>
                  {message}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={onConfirm}
                  className="flex-1 h-12 rounded-2xl font-black text-sm tracking-wide transition-all active:scale-95"
                  style={{
                    backgroundColor: style.btnBg,
                    color: style.btnText,
                    boxShadow: `0 4px 12px ${style.iconBg}`,
                  }}
                >
                  {confirmLabel}
                </button>
                <button
                  onClick={onCancel}
                  className="flex-1 h-12 rounded-2xl font-black text-sm tracking-wide border transition-all active:scale-95"
                  style={{
                    backgroundColor: v('bg-card'),
                    borderColor: v('border'),
                    color: v('text-secondary'),
                  }}
                >
                  {cancelLabel}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
