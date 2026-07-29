import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/axios';
import {
  BuildingStorefrontIcon, MapPinIcon, PhoneIcon, UserCircleIcon,
  ArrowPathIcon, PlusIcon, XMarkIcon, CheckCircleIcon, MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

type Station = {
  id: number;
  name: string;
  code?: string;
  city?: string;
  address?: string;
  phone?: string;
  creator?: { name?: string };
};

const PoliceStations: React.FC = () => {
  usePageTitle('police-stations');
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState('');
  const queryClient = useQueryClient();

  const { data: stations, isLoading, refetch } = useQuery({
    queryKey: ['police-stations'],
    queryFn: async () => {
      const res = await api.get('/api/police-stations');
      return res.data.data as Station[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await api.post('/api/police-stations', data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['police-stations'] });
      setShowForm(false);
    },
  });

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: v('gold') }} />
            <span className="meta-label" style={{ color: v('gold') }}>سجل مراكز الشرطة</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>مراكز الشرطة المسجلة</h1>
          <p className="meta-label font-bold" style={{ color: v('text-secondary') }}>
            قاعدة بيانات مراكز الشرطة المرتبطة بإشعارات سوق الذهب وأنظمة التحقيق.
          </p>
        </div>

        <div className="flex items-center gap-4 flex-wrap">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={() => refetch()}
            className="vercel-button-secondary h-11 w-11 p-0 flex items-center justify-center">
            <ArrowPathIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </motion.button>
          <div className="vercel-card rounded-3xl px-4 py-3 md:px-8 md:py-5">
            <div className="text-[10px] font-black uppercase tracking-widest" style={{ color: v('text-muted') }}>عدد المراكز</div>
            <div className="text-3xl font-black" style={{ color: v('text-primary') }}>{stations?.length ?? 0}</div>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={() => setShowForm(true)}
            className="vercel-button-primary h-11 px-4 md:px-6 flex items-center gap-2">
            <PlusIcon className="w-4 h-4" />
            <span className="meta-label">إضافة مركز شرطة</span>
          </motion.button>
        </div>
      </header>

      {/* Search */}
      <div className="relative group" style={{ marginBottom: '-0.5rem' }}>
        <MagnifyingGlassIcon className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('text-muted') }} />
        <input type="text" placeholder="البحث في مراكز الشرطة بالاسم، الكود، أو المدينة..."
          className="vercel-input w-full h-14 pr-14 text-sm"
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isLoading ? (
          [...Array(4)].map((_, idx) => (
            <div key={idx} className="animate-pulse h-56 rounded-3xl" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }} />
          ))
        ) : (stations ?? []).filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase()) || (s.code ?? '').toLowerCase().includes(search.toLowerCase()) || (s.city ?? '').toLowerCase().includes(search.toLowerCase())).length === 0 ? (
          <div className="col-span-full vercel-card rounded-[3rem] py-12 md:py-20 px-8 text-center" style={{ color: v('text-secondary') }}>
            <div className="w-20 h-20 mx-auto mb-6 rounded-3xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow') }}>
              <BuildingStorefrontIcon className="w-10 h-10" style={{ color: v('gold') }} />
            </div>
            <p className="text-2xl font-black" style={{ color: v('text-primary') }}>{search ? 'لا توجد نتائج للبحث' : 'لم يتم تسجيل أي مركز شرطة'}</p>
            <p className="meta-label mt-3">{search ? 'حاول تغيير معايير البحث.' : 'أضف المراكز لتتمكن من ربطها بحالات البلاغ والتحقيق.'}</p>
            {!search && <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => setShowForm(true)}
              className="vercel-button-primary mt-6 px-8 py-3 flex items-center gap-2 mx-auto">
              <PlusIcon className="w-4 h-4" />
              <span className="meta-label">إضافة مركز شرطة</span>
            </motion.button>}
          </div>
        ) : (
          (stations ?? []).filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase()) || (s.code ?? '').toLowerCase().includes(search.toLowerCase()) || (s.city ?? '').toLowerCase().includes(search.toLowerCase())).map((station) => (
            <motion.div
              key={station.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="vercel-card rounded-3xl border p-4 md:p-8 group transition-all hover:shadow-xl"
              style={{ borderColor: v('border'), boxShadow: `0 0 0 1px ${v('border')}` }}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all group-hover:scale-110"
                    style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}` }}>
                    <BuildingStorefrontIcon className="w-5 h-5" style={{ color: v('gold') }} />
                  </div>
                  <div>
                    <h2 className="text-lg font-black" style={{ color: v('text-primary') }}>{station.name}</h2>
                    <p className="text-xs font-black tracking-wider" style={{ color: v('text-secondary') }}>
                      {station.code || '—'} · {station.city || '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                  <div className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>الهاتف</div>
                  <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: v('text-primary') }}>
                    <PhoneIcon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold') }} />
                    <span className="truncate">{station.phone || 'غير متوفر'}</span>
                  </div>
                </div>
                <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                  <div className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>العنوان</div>
                  <div className="flex items-center gap-1.5 text-xs font-black truncate" style={{ color: v('text-primary') }}>
                    <MapPinIcon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold') }} />
                    <span className="truncate">{station.address || 'غير محدد'}</span>
                  </div>
                </div>
                <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                  <div className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>مدخل النظام</div>
                  <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: v('text-primary') }}>
                    <UserCircleIcon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold') }} />
                    <span className="truncate">{station.creator?.name || 'النظام'}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* ── Add Station Modal ── */}
      <AnimatePresence>
        {showForm && (
          <AddStationModal
            onClose={() => setShowForm(false)}
            onSubmit={(data) => createMutation.mutate(data)}
            isPending={createMutation.isPending}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Add Station Modal ──────────────────────────────────────────── */
const AddStationModal: React.FC<{
  onClose: () => void;
  onSubmit: (data: any) => void;
  isPending: boolean;
}> = ({ onClose, onSubmit, isPending }) => {
  const [form, setForm] = useState({
    name: '', code: '', city: '', address: '', phone: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSubmit(form);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3"
      style={{ backgroundColor: v('backdrop'), backdropFilter: 'blur(12px)' }}
      onClick={onClose}
    >
      <motion.div initial={{ opacity: 0, scale: 0.92, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }} transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="vercel-card w-full max-w-lg rounded-3xl border overflow-hidden shadow-2xl"
        style={{ borderColor: v('border'), boxShadow: `0 0 0 1px ${v('border')}, 0 25px 50px rgba(0,0,0,0.5)` }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 pt-4 pb-3 md:px-6 md:pt-5 md:pb-4 flex items-center justify-between gap-3 border-b"
          style={{ borderColor: v('border'), background: `linear-gradient(135deg, ${v('gold-glow')}, transparent 70%)` }}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}`, color: v('gold') }}>
              <PlusIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest mb-0.5" style={{ color: v('gold') }}>
                مركز شرطة جديد
              </div>
              <h2 className="text-sm font-black leading-tight" style={{ color: v('text-primary') }}>
                إضافة مركز شرطة
              </h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl transition-all hover:scale-110 shrink-0"
            style={{ color: v('text-muted'), backgroundColor: v('bg-sidebar') }}>
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-4 py-4 md:px-6 md:py-5 space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest block mb-2" style={{ color: v('gold') }}>
              اسم المركز *
            </label>
            <input type="text" required
              className="vercel-input w-full h-12 text-sm"
              placeholder="مثال: مركز شرطة حي المزة"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest block mb-2" style={{ color: v('gold') }}>
                الكود
              </label>
              <input type="text"
                className="vercel-input w-full h-12 text-sm font-mono"
                placeholder="مثال: HM-001"
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value })}
              />
            </div>
            <div>
              <label className="text-[10px] font-black uppercase tracking-widest block mb-2" style={{ color: v('gold') }}>
                المدينة
              </label>
              <input type="text"
                className="vercel-input w-full h-12 text-sm"
                placeholder="مثال: حماة"
                value={form.city}
                onChange={e => setForm({ ...form, city: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest block mb-2" style={{ color: v('gold') }}>
              العنوان
            </label>
            <input type="text"
              className="vercel-input w-full h-12 text-sm"
              placeholder="مثال: شارع המצلاسي"
              value={form.address}
              onChange={e => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest block mb-2" style={{ color: v('gold') }}>
              رقم الهاتف
            </label>
            <input type="text"
              className="vercel-input w-full h-12 text-sm font-mono"
              placeholder="مثال: 031-2333001"
              value={form.phone}
              onChange={e => setForm({ ...form, phone: e.target.value })}
            />
          </div>

          <div className="flex items-center gap-3 pt-4 border-t" style={{ borderColor: v('border') }}>
            <button type="button" onClick={onClose}
              className="flex-1 h-12 rounded-2xl vercel-button-secondary">
              <span className="meta-label">إلغاء</span>
            </button>
            <button type="submit" disabled={isPending || !form.name.trim()}
              className="flex-1 h-12 rounded-2xl vercel-button-primary flex items-center justify-center gap-2 disabled:opacity-50">
              {isPending ? (
                <div className="w-4 h-4 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--text-on-gold)', borderTopColor: 'transparent' }} />
              ) : (
                <CheckCircleIcon className="w-4 h-4" />
              )}
              <span className="meta-label">إضافة المركز</span>
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default PoliceStations;
