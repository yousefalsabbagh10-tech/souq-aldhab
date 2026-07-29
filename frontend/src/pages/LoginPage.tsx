import React, { useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/axios';
import {
  ShieldCheckIcon,
  LockClosedIcon,
  EnvelopeIcon,
  ArrowPathIcon,
  ChevronLeftIcon,
} from '@heroicons/react/24/outline';
import ThemeToggle from '../components/ThemeToggle';

import { usePageTitle } from '../hooks/usePageTitle';
import { v } from '../lib/utils';

const LoginPage: React.FC = () => {
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]       = useState('');
  const login = useAuthStore(s => s.login);

  const getErrorMessage = (err: unknown, fallback: string) => {
    if (typeof err === 'object' && err !== null && 'response' in err) {
      const response = (err as { response?: { data?: { message?: string } } }).response;
      return response?.data?.message || fallback;
    }

    if (err instanceof Error) {
      return err.message;
    }

    return fallback;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true); setError('');
    try {
      const r = await api.post('/api/auth/login', { email, password });
      login(r.data.user, r.data.token);
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'فشل تسجيل الدخول. تأكد من البيانات.'));
    } finally { setIsLoading(false); }
  };

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center relative overflow-hidden transition-colors duration-400 font-arabic"
      style={{ backgroundColor: v('bg-page'), color: v('text-primary') }}
      dir="rtl"
    >
      {/* Ambient orbs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-15%] w-[60%] h-[60%] rounded-full blur-[130px]"
          style={{ backgroundColor: v('gold-glow'), opacity: 0.8 }} />
        <div className="absolute bottom-[-20%] left-[-15%] w-[50%] h-[50%] rounded-full blur-[110px]"
          style={{ backgroundColor: v('gold-glow'), opacity: 0.5 }} />
      </div>

      {/* Theme toggle — top right */}
      <div className="absolute top-6 left-6 z-20">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-[440px] px-5 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-3xl p-8 md:p-12 relative overflow-hidden"
          style={{
            backgroundColor: v('bg-card'),
            border: `1px solid ${v('border')}`,
            boxShadow: v('shadow-lg'),
          }}
        >
          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-3xl"
            style={{ background: `linear-gradient(to left, transparent, ${v('gold')}, transparent)` }} />

          {/* Logo + Heading */}
          <div className="flex flex-col items-center mb-10">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.18, duration: 0.5 }}
              className="w-18 h-18 rounded-2xl flex items-center justify-center mb-6 relative overflow-hidden"
              style={{
                width: 72, height: 72,
                backgroundColor: v('gold-glow'),
                border: `1px solid ${v('border-strong')}`,
              }}
            >
              <ShieldCheckIcon className="w-9 h-9" style={{ color: v('gold') }} />
            </motion.div>

            <h1 className="text-3xl font-black tracking-tighter mb-2" style={{ color: v('text-primary') }}>
              سوق الذهب
            </h1>
            <div className="flex items-center gap-3">
              <div className="h-px w-8" style={{ backgroundColor: v('border-strong') }} />
              <span className="meta-label" style={{ color: v('text-muted') }}>
                المنظومة الأمنية المركزية
              </span>
              <div className="h-px w-8" style={{ backgroundColor: v('border-strong') }} />
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                  className="p-3 rounded-xl text-xs text-center font-black uppercase tracking-widest"
                  style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red')}`, color: v('red') }}>
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email */}
            <div className="space-y-2">
              <label className="vercel-label px-1"
                style={{ color: v('text-muted') }}>معرف الوصول (البريد)</label>
              <div className="relative group">
                <EnvelopeIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-300"
                  style={{ color: v('text-muted') }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  className="vercel-input w-full h-12 pr-12"
                  placeholder="name@agency.gov.sy" required />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="vercel-label px-1"
                style={{ color: v('text-muted') }}>كلمة المرور المشفرة</label>
              <div className="relative group">
                <LockClosedIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-300"
                  style={{ color: v('text-muted') }} />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                  className="vercel-input w-full h-12 pr-12"
                  placeholder="••••••••••••" required />
              </div>
            </div>

            {/* Submit */}
            <motion.button type="submit" disabled={isLoading}
              whileHover={!isLoading ? { scale: 1.01, y: -1 } : {}}
              whileTap={{ scale: 0.98 }}
              className="vercel-button-primary w-full h-13 rounded-2xl meta-label uppercase tracking-[0.3em] flex items-center justify-center gap-3 mt-6"
              style={{ height: 52 }}>
              {isLoading
                ? <ArrowPathIcon className="w-5 h-5 animate-spin" />
                : (<><span>بدء جلسة العمل</span><ChevronLeftIcon className="w-4 h-4" /></>)
              }
            </motion.button>
          </form>

          {/* Footer */}
          <div className="mt-8 pt-6 border-t flex items-center justify-center gap-2"
            style={{ borderColor: v('border') }}>
            <span className="meta-label" style={{ color: v('text-secondary') }}>لا تملك تصريح وصول؟</span>
            <Link to="/register"
              className="meta-label hover:underline underline-offset-4"
              style={{ color: v('gold') }}>
              طلب اعتماد جديد
            </Link>
          </div>

          {/* Legal */}
          <div className="mt-8 flex flex-col items-center gap-1.5" style={{ opacity: 0.35 }}>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: v('red') }} />
              <span className="meta-label"
                style={{ color: v('text-primary') }}>المنطقة مراقبة إلكترونياً</span>
            </div>
            <p className="meta-label text-center leading-loose"
              style={{ color: v('text-muted') }}>
              بروتوكول حماية البيانات رقم ٤٠٢ / الجمهورية العربية السورية<br />
              وزارة الداخلية — إدارة الأمن الجنائي
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
