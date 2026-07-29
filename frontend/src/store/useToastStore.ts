import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

interface ToastState {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    const newToast = { ...toast, id, duration: toast.duration ?? 4000 };
    set((state) => ({ toasts: [...state.toasts, newToast] }));
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, newToast.duration);
  },

  removeToast: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),

  success: (title, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { id, type: 'success', title, message, duration: 4000 }] }));
    setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })), 4000);
  },

  error: (title, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { id, type: 'error', title, message, duration: 6000 }] }));
    setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })), 6000);
  },

  warning: (title, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { id, type: 'warning', title, message, duration: 5000 }] }));
    setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })), 5000);
  },

  info: (title, message) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`;
    set((state) => ({ toasts: [...state.toasts, { id, type: 'info', title, message, duration: 4000 }] }));
    setTimeout(() => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })), 4000);
  },
}));
