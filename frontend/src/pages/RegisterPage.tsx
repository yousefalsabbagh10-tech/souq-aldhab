import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/axios';
import { 
  UserIcon, 
  EnvelopeIcon, 
  LockClosedIcon, 
  ShieldCheckIcon,
  ChevronLeftIcon,
  ArrowPathIcon,
  FingerPrintIcon,
  KeyIcon,
  ShieldExclamationIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import ThemeToggle from '../components/ThemeToggle';

import { usePageTitle } from '../hooks/usePageTitle';
const v = (name: string) => `var(--${name})`;

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await api.post('/api/auth/register', formData);
      localStorage.setItem('auth_token', response.data.access_token);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'فشل التسجيل. يرجى التحقق من البيانات.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center p-8 font-arabic relative overflow-hidden transition-colors duration-400" 
      style={{ backgroundColor: v('bg-page'), color: v('text-primary') }}
      dir="rtl"
    >
      {/* Background Orbs */}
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

      <motion.div 
        initial={{ opacity: 0, y: 36 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl space-y-12 relative z-10"
      >
        <div className="text-center space-y-6">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7 }}
            className="w-24 h-24 rounded-3xl mx-auto flex items-center justify-center border shadow-2xl"
            style={{
              backgroundColor: v('gold-glow'),
              borderColor: v('border-strong'),
            }}
          >
            <ShieldCheckIcon className="w-12 h-12" style={{ color: v('gold') }} />
          </motion.div>
          
          <div className="space-y-2">
            <h1 style={{ color: v('text-primary') }} className="text-3xl font-black tracking-tighter">انضمام لمكتب الأمن</h1>
            <p style={{ color: v('gold') }} className="meta-label opacity-40">نظام الرقابة الرقمي المركزي — سوق الذهب</p>
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="vercel-card p-12 rounded-[3.5rem] relative overflow-hidden group"
          style={{
            backgroundColor: v('bg-card'),
            border: `1px solid ${v('border')}`,
            boxShadow: v('shadow-lg'),
          }}
        >
          <div 
            style={{ backgroundColor: v('gold') }}
            className="absolute top-0 right-0 w-1 h-full opacity-20 group-hover:opacity-100 transition-opacity duration-700" 
          />
          
          <form onSubmit={handleRegister} className="space-y-8">
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  style={{ backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red') }}
                  className="p-6 rounded-2xl border text-xs font-black text-center flex items-center gap-3 justify-center"
                >
                  <ShieldExclamationIcon className="w-5 h-5" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label style={{ color: v('gold') }} className="meta-label mr-4 opacity-60">الاسم العملياتي</label>
                <div className="relative group/field">
                  <UserIcon style={{ color: v('text-muted') }} className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors" />
                  <input
                    type="text"
                    required
                    placeholder="الاسم الكامل"
                    className="vercel-input w-full pr-14 py-5 text-sm font-black"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label style={{ color: v('gold') }} className="meta-label mr-4 opacity-60">البريد الأمني</label>
                <div className="relative group/field">
                  <EnvelopeIcon style={{ color: v('text-muted') }} className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors" />
                  <input
                    type="email"
                    required
                    placeholder="name@security.gov"
                    className="vercel-input w-full pr-14 py-5 text-sm font-black"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <label style={{ color: v('gold') }} className="meta-label mr-4 opacity-60">مفتاح الوصول (Password)</label>
              <div className="relative group/field">
                <KeyIcon style={{ color: v('text-muted') }} className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="vercel-input w-full pr-14 py-5 text-sm font-black"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-3">
              <label style={{ color: v('gold') }} className="meta-label mr-4 opacity-60">تأكيد مفتاح الوصول</label>
              <div className="relative group/field">
                <LockClosedIcon style={{ color: v('text-muted') }} className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="vercel-input w-full pr-14 py-5 text-sm font-black"
                  value={formData.password_confirmation}
                  onChange={(e) => setFormData({ ...formData, password_confirmation: e.target.value })}
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="vercel-button-primary w-full h-20 rounded-[2.5rem] flex items-center justify-center gap-4 active:scale-[0.98] transition-all disabled:opacity-50 shadow-3xl shadow-[#b8a57b]/20"
              >
                {isLoading ? (
                  <ArrowPathIcon style={{ color: v('text-on-gold') }} className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    <FingerPrintIcon className="w-6 h-6" />
                    <span className="meta-label">تفعيل حساب الضابط</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div style={{ borderTopColor: v('border') }} className="mt-12 pt-10 border-t text-center">
            <p style={{ color: v('text-secondary') }} className="meta-label">
              هل تمتلك تصريحاً مسبقاً؟{' '}
              <Link to="/login" style={{ color: v('gold'), borderBottomColor: v('gold') }} className="hover:text-primary transition-colors border-b pb-1">
                تسجيل الدخول للنظام
              </Link>
            </p>
          </div>
        </motion.div>

        <div className="flex items-center justify-center gap-8 meta-label">
           <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4" style={{ color: v('emerald'), opacity: 0.4 }} />
              <span style={{ color: v('text-secondary') }}>End-to-End Encryption</span>
           </div>
           <div style={{ backgroundColor: v('border-strong') }} className="w-1 h-1 rounded-full" />
           <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4" style={{ color: v('emerald'), opacity: 0.4 }} />
              <span style={{ color: v('text-secondary') }}>Biometric Ready</span>
           </div>
           <div style={{ backgroundColor: v('border-strong') }} className="w-1 h-1 rounded-full" />
           <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4" style={{ color: v('emerald'), opacity: 0.4 }} />
              <span style={{ color: v('text-secondary') }}>Centralized Audit</span>
           </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;
