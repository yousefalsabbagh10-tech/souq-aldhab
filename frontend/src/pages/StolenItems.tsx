import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/axios';
import {
  ShieldExclamationIcon, BuildingLibraryIcon, UserCircleIcon,
  ArrowPathIcon, PlusIcon, XMarkIcon, ScaleIcon,
  CalendarIcon, MapPinIcon, TagIcon, DocumentTextIcon,
  PhotoIcon, EyeIcon, CheckCircleIcon, ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

type StolenItem = {
  id: number;
  item_code: string;
  reported_by_shop?: { id: number; name: string } | null;
  reported_by_police_station?: { id: number; name: string } | null;
  reported_by_user?: { id: number; name: string } | null;
  related_person?: { id: number; full_name: string } | null;
  type: string;
  weight: string | number | null;
  karat: string | null;
  description: string | null;
  image_paths: string[] | null;
  reported_at: string | null;
  status: string;
  risk_level: string;
  location: string | null;
  created_by?: { id: number; name: string } | null;
  created_at: string;
};

const statusLabels: Record<string, string> = {
  reported: 'مبلغ عنه', under_review: 'قيد المراجعة',
  investigated: 'قيد التحقيق', recovered: 'مسترد', closed: 'مغلق',
};

const riskLabels: Record<string, string> = { low: 'منخفض', medium: 'متوسط', high: 'عالي' };

const typeOptions = ['ذهب', 'فضة', 'مجوهرات', 'سبيكة', 'عملة', 'ساعة', 'قطعة أثرية', 'آخر'];
const karatOptions = ['18', '21', '22', '24', 'unknown'];

const StolenItems: React.FC = () => {
  usePageTitle('stolen-items');
  const [filter, setFilter] = useState('all');
  const [selectedItem, setSelectedItem] = useState<StolenItem | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const queryClient = useQueryClient();

  const { data: items, isLoading, refetch } = useQuery({
    queryKey: ['stolen-items', filter],
    queryFn: async () => {
      const res = await api.get('/api/stolen-items', {
        params: { status: filter !== 'all' ? filter : undefined },
      });
      return res.data.data as StolenItem[];
    },
  });

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      {/* Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <ItemDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />
        )}
      </AnimatePresence>

      {/* Create Modal */}
      <AnimatePresence>
        {showCreate && (
          <CreateItemModal
            onClose={() => setShowCreate(false)}
            onCreated={() => { setShowCreate(false); refetch(); }}
          />
        )}
      </AnimatePresence>

      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: v('gold') }} />
            <span className="meta-label" style={{ color: v('gold') }}>مستودع العناصر المسروقة</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>سجل العناصر المسروقة</h1>
          <p className="meta-label font-bold" style={{ color: v('text-secondary') }}>
            تتبع العناصر المبلغ عنها، حالة التحقيق، ومواقع الاسترجاع ضمن شبكة سوق الذهب.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => setShowCreate(true)} className="vercel-button-primary flex items-center gap-3 px-8 py-4 rounded-2xl text-sm font-black">
            <PlusIcon className="w-5 h-5" />
            تسجيل بلاغ سرقة
          </button>
          <button onClick={() => refetch()} className="vercel-button-secondary p-3 md:p-5 rounded-2xl">
            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <div className="vercel-card rounded-3xl px-8 py-6">
            <div className="text-sm uppercase tracking-[0.3em] meta-label" style={{ color: v('text-secondary') }}>العناصر المبلغ عنها</div>
            <div className="text-4xl font-black" style={{ color: v('text-primary') }}>{items?.length ?? 0}</div>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap gap-3 items-center bg-[var(--bg-card)] rounded-3xl border border-[var(--border)] p-4">
        {['all', 'reported', 'under_review', 'investigated', 'recovered', 'closed'].map((status) => (
          <button key={status} onClick={() => setFilter(status)}
            className={`px-4 py-3 rounded-3xl font-black transition-colors ${filter === status ? 'bg-[var(--gold)] text-[var(--text-on-gold)]' : 'bg-[var(--bg-sidebar)] text-[var(--text-secondary)]'}`}>
            {status === 'all' ? 'كل الحالات' : statusLabels[status] || status.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {isLoading ? (
          [...Array(6)].map((_, idx) => (
            <div key={idx} className="animate-pulse h-80 rounded-3xl" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }} />
          ))
        ) : items?.length === 0 ? (
          <div className="col-span-1 xl:col-span-2 vercel-card rounded-[3rem] py-12 md:py-24 px-6 text-center" style={{ color: v('text-secondary') }}>
            <div className="w-20 h-20 mx-auto mb-6 rounded-3xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow') }}>
              <ShieldExclamationIcon className="w-10 h-10" style={{ color: v('gold') }} />
            </div>
            <p className="text-2xl font-black" style={{ color: v('text-primary') }}>لا توجد عناصر مسروقة</p>
            <p className="meta-label mt-3">سيعرض هذا السجل الحالات الموثقة فور تسجيلها في النظام.</p>
          </div>
        ) : (
          items.map((item: StolenItem) => (
            <motion.div key={item.id} layout initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}
              onClick={() => setSelectedItem(item)}
              className="vercel-card rounded-3xl border p-4 md:p-6 cursor-pointer group transition-all hover:shadow-xl"
              style={{ borderColor: v('border'), boxShadow: `0 0 0 1px ${v('border')}` }}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all group-hover:scale-110 group-hover:rotate-3"
                    style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}` }}>
                    <ShieldExclamationIcon className="w-5 h-5" style={{ color: v('gold') }} />
                  </div>
                  <div>
                    <h2 className="text-lg font-black group-hover:text-[var(--gold)] transition-colors" style={{ color: v('text-primary') }}>
                      {item.item_code || 'رقم غير متوفر'}
                    </h2>
                    <p className="text-xs font-bold tracking-wider" style={{ color: v('text-secondary') }}>
                      {item.type || 'غير مصنف'} {item.karat ? `· ${item.karat} قيراط` : ''} {item.weight ? `· ${item.weight}g` : ''}
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-2xl text-xs font-black shrink-0 flex items-center gap-1.5" style={{
                  backgroundColor: item.status === 'recovered' ? v('emerald-bg') : item.status === 'closed' ? v('red-bg') : item.status === 'investigated' ? v('amber-bg') : v('gold-glow'),
                  color: item.status === 'recovered' ? v('emerald') : item.status === 'closed' ? v('red') : item.status === 'investigated' ? v('amber') : v('gold'),
                  border: `1px solid ${item.status === 'recovered' ? v('emerald-border') : item.status === 'closed' ? v('red-border') : item.status === 'investigated' ? v('amber-border') : v('amber-border')}`,
                }}>
                  {item.status === 'recovered' && <CheckCircleIcon className="w-3.5 h-3.5" />}
                  {statusLabels[item.status] || item.status.replace('_', ' ')}
                </span>
              </div>

              {item.description && (
                <p className="text-xs leading-relaxed mb-4 line-clamp-2 px-1" style={{ color: v('text-muted') }}>
                  {item.description}
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                {[
                  { label: 'المحل', value: item.reported_by_shop?.name || '—' },
                  { label: 'المخاطر', value: riskLabels[item.risk_level] || '—', color: item.risk_level === 'high' ? v('red') : item.risk_level === 'medium' ? v('amber') : v('emerald') },
                  { label: 'التاريخ', value: item.reported_at ? new Date(item.reported_at).toLocaleDateString('ar-EG') : '—' },
                  { label: 'الموقع', value: item.location || '—' },
                ].map((field, i) => (
                  <div key={i} className="p-2.5 rounded-xl" style={{ backgroundColor: v('bg-sidebar') }}>
                    <p className="text-[9px] font-bold uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>{field.label}</p>
                    <p className="text-xs font-black truncate" style={{ color: field.color || v('text-primary') }}>{field.value}</p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: v('border') }}>
                <div className="flex items-center gap-2 text-xs" style={{ color: v('text-muted') }}>
                  <UserCircleIcon className="w-4 h-4" />
                  <span className="truncate max-w-[150px]">{item.related_person?.full_name || 'شخص غير مرتبط'}</span>
                </div>
                <div className="text-[10px] font-black px-3 py-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300" style={{ color: v('gold'), backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}` }}>
                  عرض التفاصيل ←
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

// ── Detail Modal ──────────────────────────────────────────────────────────────
const ItemDetailModal: React.FC<{ item: StolenItem; onClose: () => void }> = ({ item, onClose }) => {
  const statusColors: Record<string, { bg: string; color: string; border: string }> = {
    recovered: { bg: v('emerald-bg'), color: v('emerald'), border: v('emerald-border') },
    closed: { bg: v('red-bg'), color: v('red'), border: v('red-border') },
    investigated: { bg: v('amber-bg'), color: v('amber'), border: v('amber-border') },
    reported: { bg: v('gold-glow'), color: v('gold'), border: v('amber-border') },
    under_review: { bg: v('gold-glow'), color: v('gold'), border: v('amber-border') },
  };
  const statusStyle = statusColors[item.status] || statusColors.reported;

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
        <div className="px-4 pt-4 pb-3 md:px-6 md:pt-5 md:pb-4 flex items-center justify-between gap-3 border-b"
          style={{ borderColor: v('border'), background: `linear-gradient(135deg, ${v('gold-glow')}, transparent 70%)` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: statusStyle.bg, border: `1px solid ${statusStyle.border}` }}>
              <ShieldExclamationIcon className="w-5 h-5" style={{ color: statusStyle.color }} />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest mb-0.5" style={{ color: statusStyle.color }}>
                {statusLabels[item.status] || item.status}
              </div>
              <h2 className="text-sm font-black leading-tight" style={{ color: v('text-primary') }}>
                {item.item_code || 'عنصر مسروق'}
              </h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl transition-all hover:scale-110 shrink-0"
            style={{ color: v('text-muted'), backgroundColor: v('bg-sidebar') }}>
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4 md:px-6 md:py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <MetaCard icon={TagIcon} label="النوع" value={item.type || 'غير محدد'} />
            <MetaCard icon={ScaleIcon} label="الوزن" value={item.weight ? `${item.weight}g` : 'غير محدد'} />
            <MetaCard icon={TagIcon} label="العيار" value={item.karat ? `${item.karat}K` : 'غير محدد'} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <MetaCard icon={ExclamationTriangleIcon} label="المخاطر" value={riskLabels[item.risk_level] || item.risk_level}
              valueColor={item.risk_level === 'high' ? v('red') : item.risk_level === 'medium' ? v('amber') : v('emerald')} />
            <MetaCard icon={CalendarIcon} label="التاريخ" value={item.reported_at ? new Date(item.reported_at).toLocaleDateString('ar-EG') : 'غير محدد'} />
            <MetaCard icon={MapPinIcon} label="الموقع" value={item.location || 'غير محدد'} />
          </div>

          {item.description && (
            <div className="space-y-1.5">
              <div className="text-[10px] font-black uppercase tracking-widest" style={{ color: v('text-muted') }}>الوصف</div>
              <div className="p-3 rounded-2xl text-xs leading-relaxed font-medium"
                style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}`, color: v('text-secondary') }}>
                {item.description}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <InfoCard label="المحل المبلغ" value={item.reported_by_shop?.name || 'غير مرتبط'} />
            <InfoCard label="مركز الشرطة" value={item.reported_by_police_station?.name || 'غير مرتبط'} />
            <InfoCard label="الشخص المرتبط" value={item.related_person?.full_name || 'غير متوفر'} />
            <InfoCard label="المسجل بواسطة" value={item.reported_by_user?.name || item.created_by?.name || 'النظام'} />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const MetaCard: React.FC<{ icon: React.FC<any>; label: string; value: string; valueColor?: string }> = ({ icon: Icon, label, value, valueColor }) => (
  <div className="p-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
    <div className="flex items-center gap-1.5 mb-1">
      <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold'), opacity: 0.7 }} />
      <div className="text-[9px] font-black uppercase tracking-widest truncate" style={{ color: v('gold'), opacity: 0.6 }}>{label}</div>
    </div>
    <div className="text-xs font-black truncate" style={{ color: valueColor || v('text-primary') }}>{value}</div>
  </div>
);

const InfoCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
    <div className="text-[9px] font-black uppercase tracking-widest mb-1 truncate" style={{ color: v('gold'), opacity: 0.6 }}>{label}</div>
    <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>{value}</div>
  </div>
);

// ── Create Modal ─────────────────────────────────────────────────────────────
const CreateItemModal: React.FC<{ onClose: () => void; onCreated: () => void }> = ({ onClose, onCreated }) => {
  const [form, setForm] = useState({
    item_code: '', type: '', weight: '', karat: '', description: '', location: '', risk_level: 'medium',
    reported_by_shop_id: '', related_person_id: '', reported_by_police_station_id: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const { data: shops } = useQuery({
    queryKey: ['shops-list'],
    queryFn: async () => {
      const res = await api.get('/api/shops');
      return res.data?.data || [];
    },
  });

  const { data: persons } = useQuery({
    queryKey: ['persons-list'],
    queryFn: async () => {
      const res = await api.get('/api/persons');
      return res.data?.data || [];
    },
  });

  const { data: stations } = useQuery({
    queryKey: ['stations-list'],
    queryFn: async () => {
      const res = await api.get('/api/police-stations');
      return res.data?.data || [];
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.item_code.trim()) { alert('رمز القطعة مطلوب'); return; }
    setSubmitting(true);
    try {
      await api.post('/api/stolen-items', {
        ...form,
        weight: form.weight ? parseFloat(form.weight) : null,
        reported_by_shop_id: form.reported_by_shop_id || null,
        related_person_id: form.related_person_id || null,
        reported_by_police_station_id: form.reported_by_police_station_id || null,
        reported_at: new Date().toISOString(),
      });
      alert('تم تسجيل بلاغ السرقة بنجاح');
      onCreated();
    } catch (err: any) {
      alert(err?.response?.data?.message || 'فشل تسجيل البلاغ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3"
      style={{ backgroundColor: v('backdrop'), backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }} transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="vercel-card w-full max-w-lg rounded-3xl border overflow-hidden shadow-2xl max-h-[85vh] flex flex-col"
        style={{ borderColor: v('border') }} onClick={(e) => e.stopPropagation()} dir="rtl"
      >
        <div className="px-4 pt-4 pb-3 md:px-6 md:pt-5 md:pb-4 flex items-center justify-between gap-3 border-b shrink-0"
          style={{ borderColor: v('border'), background: `linear-gradient(to bottom right, var(--gold-glow), transparent)` }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: v('bg-input'), border: `1px solid ${v('border-strong')}` }}>
              <PlusIcon className="w-5 h-5" style={{ color: v('gold') }} />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: v('gold'), opacity: 0.6 }}>بلاغ جديد</div>
              <h2 className="text-sm font-black leading-tight" style={{ color: v('text-primary') }}>تسجيل عنصر مسروق</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl transition-colors" style={{ color: v('text-muted') }}>
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-4 py-4 md:px-6 md:py-5 space-y-3 overflow-y-auto flex-1">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>رمز القطعة *</label>
            <input value={form.item_code} onChange={(e) => setForm({ ...form, item_code: e.target.value })}
              placeholder="STL-2026-001"
              className="vercel-input w-full text-sm font-black" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>النوع</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="vercel-input w-full text-xs font-black text-center">
                <option value="">النوع</option>
                {typeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>العيار</label>
              <select value={form.karat} onChange={(e) => setForm({ ...form, karat: e.target.value })}
                className="vercel-input w-full text-xs font-black text-center">
                <option value="">العيار</option>
                {karatOptions.map((k) => <option key={k} value={k}>{k === 'unknown' ? 'غير معروف' : `${k}K`}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>الوزن</label>
              <input type="number" step="0.01" value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })}
                placeholder="جرام"
                className="vercel-input w-full text-xs font-black" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>المخاطر</label>
              <select value={form.risk_level} onChange={(e) => setForm({ ...form, risk_level: e.target.value })}
                className="vercel-input w-full text-xs font-black text-center">
                <option value="low">منخفض</option>
                <option value="medium">متوسط</option>
                <option value="high">عالي</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>الموقع</label>
              <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="الموقع"
                className="vercel-input w-full text-xs font-black" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>المحل المبلغ</label>
              <select value={form.reported_by_shop_id} onChange={(e) => setForm({ ...form, reported_by_shop_id: e.target.value })}
                className="vercel-input w-full text-xs font-black text-center">
                <option value="">اختر المحل (اختياري)</option>
                {shops?.map((shop: any) => <option key={shop.id} value={shop.id}>{shop.name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>الشخص المرتبط</label>
              <select value={form.related_person_id} onChange={(e) => setForm({ ...form, related_person_id: e.target.value })}
                className="vercel-input w-full text-xs font-black text-center">
                <option value="">اختر الشخص (اختياري)</option>
                {persons?.map((p: any) => <option key={p.id} value={p.id}>{p.full_name}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>مركز الشرطة</label>
              <select value={form.reported_by_police_station_id} onChange={(e) => setForm({ ...form, reported_by_police_station_id: e.target.value })}
                className="vercel-input w-full text-xs font-black text-center">
                <option value="">اختر المركز (اختياري)</option>
                {stations?.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>الوصف</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="وصف تفصيلي للقطعة..." rows={2}
              className="vercel-input w-full text-xs font-black resize-none" />
          </div>

          <button type="submit" disabled={submitting}
            className="vercel-button-primary w-full py-3 rounded-xl text-sm font-black flex items-center justify-center gap-2">
            {submitting ? 'جاري التسجيل...' : 'تسجيل البلاغ'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default StolenItems;
