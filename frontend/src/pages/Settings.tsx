import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  UserIcon,
  EnvelopeIcon,
  KeyIcon,
  ShieldCheckIcon,
  BellAlertIcon,
  PaintBrushIcon,
  LanguageIcon,
  DevicePhoneMobileIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { useToastStore } from '../store/useToastStore';
import api from '../lib/axios';
import ThemeToggle from '../components/ThemeToggle';

import { usePageTitle } from '../hooks/usePageTitle';
const v = (name: string) => `var(--${name})`;

const Settings: React.FC = () => {
  usePageTitle('settings');
  const { user, setUser } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const { success, error } = useToastStore();

  const [activeTab, setActiveTab] = useState<'profile' | 'security' | 'preferences'>('profile');
  const [isSaving, setIsSaving] = useState(false);

  // Profile Form
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  // Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // Fake API call for now if endpoint doesn't exist, replace with real when ready
      await api.put('/api/user/profile', { name, email });
      setUser({ ...user!, name, email });
      success('تم التحديث بنجاح', 'تم حفظ التغييرات على ملفك الشخصي.');
    } catch (err: any) {
      error('فشل التحديث', err.response?.data?.message || 'حدث خطأ أثناء حفظ البيانات.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      error('خطأ', 'كلمات المرور الجديدة غير متطابقة.');
      return;
    }
    setIsSaving(true);
    try {
      await api.put('/api/user/password', { current_password: currentPassword, password: newPassword, password_confirmation: confirmPassword });
      success('تم التحديث بنجاح', 'تم تغيير كلمة المرور بنجاح.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      error('فشل التحديث', err.response?.data?.message || 'تأكد من صحة كلمة المرور الحالية.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto space-y-8 pb-32 font-arabic" dir="rtl">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border" style={{ backgroundColor: v('gold-glow'), borderColor: v('gold') }}>
              <div className="w-1.5 h-1.5 rounded-full bg-brand-gold animate-pulse" />
              <span className="meta-label" style={{ color: v('gold') }}>Sovereign Configuration</span>
            </div>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>
            الإعدادات والتكوين
          </h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed" style={{ color: v('text-muted') }}>
            إدارة الملف الشخصي، الأمان، وتفضيلات النظام
          </p>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full lg:w-64 shrink-0 space-y-2">
          {[
            { id: 'profile', icon: UserIcon, label: 'الملف الشخصي', desc: 'البيانات الشخصية' },
            { id: 'security', icon: ShieldCheckIcon, label: 'الأمان والدخول', desc: 'كلمة المرور والجلسات' },
            { id: 'preferences', icon: PaintBrushIcon, label: 'التفضيلات', desc: 'المظهر واللغة' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all text-right border border-transparent"
              style={{
                backgroundColor: activeTab === tab.id ? v('bg-card') : 'transparent',
                borderColor: activeTab === tab.id ? v('border') : 'transparent',
                boxShadow: activeTab === tab.id ? `0 10px 30px rgba(0,0,0,0.1)` : 'none',
              }}
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                   style={{ backgroundColor: activeTab === tab.id ? v('gold-glow') : v('bg-card'), color: activeTab === tab.id ? v('gold') : v('text-muted') }}>
                <tab.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black" style={{ color: activeTab === tab.id ? v('text-primary') : v('text-secondary') }}>
                  {tab.label}
                </div>
                <div className="text-[10px] font-bold mt-0.5" style={{ color: v('text-muted') }}>
                  {tab.desc}
                </div>
              </div>
            </button>
          ))}
        </aside>

        {/* Content */}
        <div className="flex-1 space-y-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="vercel-card p-6 md:p-8 rounded-[2rem] space-y-8"
          >
            {activeTab === 'profile' && (
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="flex items-center gap-4 pb-6 border-b" style={{ borderColor: v('border') }}>
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-2xl"
                       style={{ background: `linear-gradient(135deg, ${v('gold')}, ${v('gold-bright')})`, color: v('text-on-gold') }}>
                    {user?.name?.[0] || 'A'}
                  </div>
                  <div>
                    <h3 className="text-lg font-black" style={{ color: v('text-primary') }}>الصورة الشخصية</h3>
                    <p className="text-xs font-bold mt-1" style={{ color: v('text-muted') }}>تستخدم فقط للعرض الداخلي</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="meta-label" style={{ color: v('text-secondary') }}>الاسم الكامل</label>
                    <div className="relative">
                      <UserIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('text-muted') }} />
                      <input
                        type="text"
                        required
                        className="vercel-input w-full pr-12 h-12"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="meta-label" style={{ color: v('text-secondary') }}>البريد الإلكتروني / اسم المستخدم</label>
                    <div className="relative">
                      <EnvelopeIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('text-muted') }} />
                      <input
                        type="email"
                        required
                        className="vercel-input w-full pr-12 h-12"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button type="submit" disabled={isSaving} className="vercel-button-primary h-12 px-8">
                    {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'security' && (
              <div className="space-y-8">
                <form onSubmit={handleUpdatePassword} className="space-y-6">
                  <div>
                    <h3 className="text-lg font-black" style={{ color: v('text-primary') }}>تغيير كلمة المرور</h3>
                    <p className="text-xs font-bold mt-1 mb-6" style={{ color: v('text-muted') }}>يرجى استخدام كلمة مرور قوية تحتوي على أرقام وأحرف</p>
                  </div>

                  <div className="space-y-4 max-w-md">
                    <div className="space-y-2">
                      <label className="meta-label" style={{ color: v('text-secondary') }}>كلمة المرور الحالية</label>
                      <div className="relative">
                        <KeyIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('text-muted') }} />
                        <input
                          type="password"
                          required
                          className="vercel-input w-full pr-12 h-12"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="meta-label" style={{ color: v('text-secondary') }}>كلمة المرور الجديدة</label>
                      <div className="relative">
                        <KeyIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('text-muted') }} />
                        <input
                          type="password"
                          required
                          className="vercel-input w-full pr-12 h-12"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="meta-label" style={{ color: v('text-secondary') }}>تأكيد كلمة المرور الجديدة</label>
                      <div className="relative">
                        <KeyIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('text-muted') }} />
                        <input
                          type="password"
                          required
                          className="vercel-input w-full pr-12 h-12"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          dir="ltr"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-start pt-2">
                    <button type="submit" disabled={isSaving} className="vercel-button-primary h-12 px-8">
                      {isSaving ? 'جاري التحديث...' : 'تحديث كلمة المرور'}
                    </button>
                  </div>
                </form>

                <div className="pt-8 border-t space-y-4" style={{ borderColor: v('border') }}>
                  <h3 className="text-lg font-black" style={{ color: v('text-primary') }}>الجلسات النشطة</h3>
                  <div className="p-4 rounded-2xl flex items-center justify-between border" style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow'), color: v('gold') }}>
                        <DevicePhoneMobileIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-black" style={{ color: v('text-primary') }}>هذا الجهاز (الجلسة الحالية)</div>
                        <div className="text-xs font-bold mt-0.5" style={{ color: v('text-muted') }}>Windows • Chrome • IP: 192.168.x.x</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircleIcon className="w-4 h-4" style={{ color: v('emerald') }} />
                      <span className="text-xs font-bold" style={{ color: v('emerald') }}>نشط الآن</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'preferences' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-lg font-black" style={{ color: v('text-primary') }}>المظهر والواجهة</h3>
                  <p className="text-xs font-bold mt-1 mb-6" style={{ color: v('text-muted') }}>تخصيص مظهر التطبيق ليتناسب مع بيئة عملك</p>
                </div>

                <div className="p-4 rounded-2xl border flex items-center justify-between" style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: v('bg-card'), color: v('text-primary'), border: `1px solid ${v('border')}` }}>
                      <PaintBrushIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-black" style={{ color: v('text-primary') }}>الوضع الداكن / المضيء</div>
                      <div className="text-xs font-bold mt-0.5" style={{ color: v('text-muted') }}>تغيير ألوان الواجهة بشكل كامل</div>
                    </div>
                  </div>
                  <ThemeToggle />
                </div>

                <div className="p-4 rounded-2xl border flex items-center justify-between" style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: v('bg-card'), color: v('text-primary'), border: `1px solid ${v('border')}` }}>
                      <LanguageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-black" style={{ color: v('text-primary') }}>لغة الواجهة</div>
                      <div className="text-xs font-bold mt-0.5" style={{ color: v('text-muted') }}>التطبيق متوفر باللغة العربية فقط حالياً</div>
                    </div>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}`, color: v('text-muted') }}>
                    العربية (افتراضي)
                  </div>
                </div>

                <div className="p-4 rounded-2xl border flex items-center justify-between" style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: v('bg-card'), color: v('text-primary'), border: `1px solid ${v('border')}` }}>
                      <BellAlertIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-black" style={{ color: v('text-primary') }}>تنبيهات النظام</div>
                      <div className="text-xs font-bold mt-0.5" style={{ color: v('text-muted') }}>تشغيل الأصوات عند وصول بلاغات جديدة</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"
                         style={{ backgroundColor: v('bg-card'), borderColor: v('border') }}></div>
                  </label>
                </div>

              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
