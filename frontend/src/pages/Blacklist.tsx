import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  NoSymbolIcon, UserMinusIcon, ShieldExclamationIcon, MagnifyingGlassIcon,
  ExclamationTriangleIcon, CalendarIcon, IdentificationIcon,
  ArrowPathIcon, ChevronLeftIcon, ShieldCheckIcon, XMarkIcon,
  DocumentTextIcon, ExclamationCircleIcon,
  ArrowDownTrayIcon, PrinterIcon
} from '@heroicons/react/24/outline';
import api from '../lib/axios';
import ConfirmDialog from '../components/ConfirmDialog';
import { downloadCSV, generatePrintTable } from '../utils/export';

import { usePageTitle } from '../hooks/usePageTitle';
const v = (n: string) => `var(--${n})`;

type BlacklistEntry = {
  id: number | string;
  person?: {
    id?: number | string;
    full_name?: string;
    national_id?: string;
    father_name?: string;
    mother_name?: string;
    birth_date?: string;
    address?: string;
    risk_level?: string;
    risk_score?: number;
    total_reports?: number;
    total_visits?: string;
    security_notes?: string;
    is_blacklisted?: boolean;
    is_watchlisted?: boolean;
    last_seen_at?: string;
  };
  reason?: string;
  created_at?: string;
  author?: { name?: string };
};

const Blacklist: React.FC = () => {
  usePageTitle('blacklist');
  const [list, setList] = useState<BlacklistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<BlacklistEntry | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<number | null>(null);

  const fetchBlacklist = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/blacklists');
      setList(res.data);
    } catch { console.error('Error loading blacklist'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBlacklist(); }, []);

  const handleRemove = async (id: number) => {
    try {
      await api.delete(`/api/blacklists/${id}`);
      fetchBlacklist();
    } catch { alert('خطأ في إزالة الشخص.'); }
  };

  const handleExportCSV = () => {
    if (!filtered.length) return;
    const headers = [
      { key: 'person.full_name', label: 'الاسم' },
      { key: 'person.national_id', label: 'الرقم الوطني' },
      { key: 'person.risk_level', label: 'مستوى المخاطر' },
      { key: 'reason', label: 'سبب الحظر' },
      { key: 'created_at', label: 'تاريخ الإدراج' },
    ];
    downloadCSV(filtered.map(item => ({
      'person.full_name': item.person?.full_name ?? '—',
      'person.national_id': item.person?.national_id ?? '—',
      'person.risk_level': item.person?.risk_level ?? '—',
      reason: item.reason ?? '—',
      created_at: item.created_at ?? '—',
    })), headers, 'blacklist_archive');
  };

  const handlePrint = () => {
    if (!filtered.length) return;
    const headers = [
      { key: 'person.full_name', label: 'الاسم' },
      { key: 'person.national_id', label: 'الرقم الوطني' },
      { key: 'person.risk_level', label: 'مستوى المخاطر' },
      { key: 'reason', label: 'سبب الحظر' },
      { key: 'created_at', label: 'تاريخ الإدراج' },
    ];
    generatePrintTable(filtered.map(item => ({
      'person.full_name': item.person?.full_name ?? '—',
      'person.national_id': item.person?.national_id ?? '—',
      'person.risk_level': item.person?.risk_level ?? '—',
      reason: item.reason ?? '—',
      created_at: item.created_at ?? '—',
    })), headers, 'سجل القائمة السوداء');
  };

  const filtered = list.filter(item =>
    (item.person?.full_name ?? '').toLowerCase().includes(search.toLowerCase()) ||
    (item.person?.national_id ?? '').includes(search)
  );

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-[3px] animate-spin"
          style={{ borderColor: v('red-bg'), borderTopColor: v('red') }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <NoSymbolIcon className="w-8 h-8" style={{ color: v('red') }} />
        </div>
      </div>
      <div className="flex flex-col items-center gap-1.5">
        <span className="meta-label animate-pulse" style={{ color: v('red') }}>جاري التحميل</span>
        <span className="meta-label" style={{ color: v('text-muted') }}>جاري فحص قواعد البيانات...</span>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 pb-32 font-arabic" dir="rtl">

      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border"
              style={{ backgroundColor: v('red-bg'), borderColor: v('red') }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: v('red') }} />
              <span className="meta-label" style={{ color: v('red') }}>تحذير أمني عالي</span>
            </div>
            <span className="meta-label" style={{ color: v('text-muted') }}>نظام الحظر الموحد</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>
            القائمة السوداء المركزية
          </h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed" style={{ color: v('text-muted') }}>
            سجل الأشخاص المحظورين من تداول الذهب والمجوهرات بقرار من الجهات الأمنية المختصة
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={fetchBlacklist} className="vercel-button-secondary h-11 md:h-12 w-full sm:w-11 flex items-center justify-center p-0">
            <ArrowPathIcon className={`w-5 h-5`} />
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={handleExportCSV} className="vercel-button-secondary h-11 md:h-12 px-4 flex items-center justify-center gap-2"
            title="تصدير كملف CSV">
            <ArrowDownTrayIcon className="w-5 h-5" />
            <span className="hidden sm:inline meta-label">تصدير</span>
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={handlePrint} className="vercel-button-secondary h-11 md:h-12 px-4 flex items-center justify-center gap-2"
            title="طباعة السجل">
            <PrinterIcon className="w-5 h-5" />
            <span className="hidden sm:inline meta-label">طباعة</span>
          </motion.button>
          <div className="flex items-center justify-center sm:justify-end gap-4 sm:gap-0 px-4 sm:px-0">
            <div className="text-center sm:text-right">
              <div className="meta-label" style={{ color: v('text-muted') }}>إجمالي المحظورين</div>
              <div className="text-xl font-black tracking-tighter" style={{ color: v('red') }}>{list.length} سجل نشط</div>
            </div>
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="relative group px-1">
        <MagnifyingGlassIcon className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-300"
          style={{ color: v('text-muted') }} />
        <input type="text" placeholder="البحث في سجل المحظورين بالاسم أو الرقم الوطني..."
          className="vercel-input w-full h-14 pr-14 text-sm"
          style={{ borderColor: v('border-input') }}
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-1">
        <AnimatePresence mode="popLayout">
          {filtered.map((item, idx) => (
            <motion.div key={item.id}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: idx * 0.05 }}
              className="vercel-card group relative overflow-hidden flex flex-col rounded-2xl"
              style={{ borderColor: v('red-bg') }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = v('red')}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = v('red-bg')}>

              {/* Watermark */}
              <div className="absolute -top-8 -left-8 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                <NoSymbolIcon className="w-44 h-44" style={{ color: v('red') }} />
              </div>

              <div className="p-4 md:p-7 space-y-6 relative z-10">
                {/* Person Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-11 h-11 md:w-14 md:h-14 rounded-2xl flex items-center justify-center border transition-all duration-400 group-hover:scale-110 group-hover:rotate-3"
                      style={{ backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red') }}>
                      <IdentificationIcon className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-black text-lg tracking-tight transition-colors duration-300"
                        style={{ color: v('text-primary') }}>
                        {item.person?.full_name}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="meta-label font-mono"
                          style={{ color: v('red') }}>{item.person?.national_id}</span>
                      </div>
                    </div>
                  </div>
                  <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                    onClick={() => handleRemove(item.id)}
                    className="p-2.5 rounded-xl border transition-all"
                    style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('text-muted') }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.color = v('red'); (e.currentTarget as HTMLElement).style.borderColor = v('red'); }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.color = v('text-muted'); (e.currentTarget as HTMLElement).style.borderColor = v('border'); }}>
                    <UserMinusIcon className="w-4 h-4" />
                  </motion.button>
                </div>

                {/* Reason Card */}
                <div className="p-3 md:p-5 rounded-xl border space-y-4"
                  style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
                  <div className="flex items-start gap-3">
                    <div className="p-1.5 rounded-lg shrink-0 mt-0.5" style={{ backgroundColor: v('red-bg') }}>
                      <ExclamationTriangleIcon className="w-3.5 h-3.5" style={{ color: v('red') }} />
                    </div>
                    <div>
                      <span className="meta-label block mb-1.5"
                        style={{ color: v('text-muted') }}>السبب القانوني للحظر</span>
                      <p className="text-xs font-bold leading-relaxed" style={{ color: v('text-secondary') }}>{item.reason}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 pt-4 border-t" style={{ borderColor: v('border') }}>
                    <div>
                      <span className="meta-label block mb-1" style={{ color: v('text-muted') }}>تاريخ الحظر</span>
                      <div className="flex items-center gap-1.5 meta-label" style={{ color: v('text-primary') }}>
                        <CalendarIcon className="w-3 h-3" style={{ color: v('text-muted') }} />
                        {new Date(item.created_at).toLocaleDateString('ar-SY')}
                      </div>
                    </div>
                    <div className="w-px h-8" style={{ backgroundColor: v('border') }} />
                    <div>
                      <span className="meta-label block mb-1" style={{ color: v('text-muted') }}>المسؤول</span>
                      <div className="flex items-center gap-1.5 meta-label" style={{ color: v('text-primary') }}>
                        <ShieldCheckIcon className="w-3 h-3" style={{ color: v('text-muted') }} />
                        {item.author?.name || 'المقر الرئيسي'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: v('red') }} />
                    <span className="meta-label" style={{ color: v('red') }}>نشط تحت المراقبة</span>
                  </div>
                  <button
                    onClick={() => setSelectedEntry(item)}
                    className="vercel-button-primary h-9 px-4 text-[10px]">
                    التفاصيل<ChevronLeftIcon className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty */}
        {filtered.length === 0 && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="col-span-full vercel-card py-16 md:py-28 text-center space-y-6 rounded-2xl">
            <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto"
              style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red')}` }}>
              <ShieldExclamationIcon className="w-10 h-10" style={{ color: v('red') }} />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-black tracking-tighter" style={{ color: v('text-primary') }}>السجل نظيف</h3>
              <p className="text-sm font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>
                لا يوجد أشخاص محظورين يطابقون معايير البحث
              </p>
            </div>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => setSearch('')}
              className="vercel-button-secondary py-3 px-10 meta-label mx-auto">
              مسح الفلاتر
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* ── Detail Modal ── */}
      <AnimatePresence>
        {selectedEntry && (
          <DetailModal entry={selectedEntry} onClose={() => setSelectedEntry(null)} onRemoveClick={setConfirmRemoveId} />
        )}
      </AnimatePresence>

      {/* ── Confirm Remove Dialog ── */}
      <ConfirmDialog
        isOpen={confirmRemoveId !== null}
        title="إزالة من القائمة السوداء"
        message="هل أنت متأكد من إزالة هذا الشخص من القائمة السوداء؟ لا يمكن التراجع عن هذا الإجراء."
        confirmLabel="إزالة"
        cancelLabel="إلغاء"
        variant="danger"
        onConfirm={() => { if (confirmRemoveId !== null) handleRemove(confirmRemoveId); setConfirmRemoveId(null); }}
        onCancel={() => setConfirmRemoveId(null)}
      />
    </div>
  );
};

/* ── Detail Modal Component ─────────────────────────────────────── */
const DetailModal: React.FC<{
  entry: BlacklistEntry;
  onClose: () => void;
  onRemoveClick: (id: number) => void;
}> = ({ entry, onClose, onRemoveClick }) => {
  const person = entry.person;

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
          style={{ borderColor: v('border'), background: `linear-gradient(135deg, ${v('red-bg')}, transparent 70%)` }}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red')}`, color: v('red') }}>
              <NoSymbolIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest mb-0.5" style={{ color: v('red') }}>
                شخص محظور
              </div>
              <h2 className="text-sm font-black leading-tight" style={{ color: v('text-primary') }}>
                {person?.full_name || 'اسم غير متوفر'}
              </h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl transition-all hover:scale-110 shrink-0"
            style={{ color: v('text-muted'), backgroundColor: v('bg-sidebar') }}>
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 py-4 md:px-6 md:py-5 space-y-4 max-h-[70vh] overflow-y-auto">

          {/* Identity */}
          <SectionTitle icon={IdentificationIcon} title="البيانات الشخصية" />
          <div className="grid grid-cols-2 gap-3">
            <InfoCard label="الاسم الكامل" value={person?.full_name || '—'} />
            <InfoCard label="رقم الهوية" value={person?.national_id || '—'} mono />
            <InfoCard label="اسم الأب" value={person?.father_name || '—'} />
            <InfoCard label="اسم الأم" value={person?.mother_name || '—'} />
            <InfoCard label="تاريخ الميلاد" value={person?.birth_date || '—'} />
            <InfoCard label="العنوان" value={person?.address || '—'} />
          </div>

          {/* Risk */}
          <SectionTitle icon={ExclamationCircleIcon} title="تقييم المخاطر" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl text-center" style={{
              backgroundColor: person?.risk_level === 'high' ? v('red-bg') : person?.risk_level === 'medium' ? v('amber-bg') : v('emerald-bg'),
              border: `1px solid ${person?.risk_level === 'high' ? v('red') : person?.risk_level === 'medium' ? v('amber') : v('emerald')}`,
            }}>
              <div className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>المستوى</div>
              <div className="text-sm font-black" style={{
                color: person?.risk_level === 'high' ? v('red') : person?.risk_level === 'medium' ? v('amber') : v('emerald')
              }}>
                {person?.risk_level === 'high' ? 'مرتفع' : person?.risk_level === 'medium' ? 'متوسط' : 'منخفض'}
              </div>
            </div>
            <div className="p-3 rounded-2xl text-center" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
              <div className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>البلاغات</div>
              <div className="text-sm font-black" style={{ color: v('text-primary') }}>{person?.total_reports ?? 0}</div>
            </div>
            <div className="p-3 rounded-2xl text-center" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
              <div className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>الزيارات</div>
              <div className="text-sm font-black" style={{ color: v('text-primary') }}>{person?.total_visits ?? 0}</div>
            </div>
          </div>

          {/* Status */}
          <SectionTitle icon={ShieldExclamationIcon} title="الحالة الأمنية" />
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-2xl flex items-center gap-2" style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red')}` }}>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: v('red') }} />
              <span className="text-xs font-black" style={{ color: v('red') }}>
                {person?.is_blacklisted ? 'محظور' : 'غير محظور'}
              </span>
            </div>
            <div className="p-3 rounded-2xl flex items-center gap-2" style={{
              backgroundColor: person?.is_watchlisted ? v('amber-bg') : v('bg-sidebar'),
              border: `1px solid ${person?.is_watchlisted ? v('amber') : v('border')}`,
            }}>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: person?.is_watchlisted ? v('amber') : v('text-muted') }} />
              <span className="text-xs font-black" style={{ color: person?.is_watchlisted ? v('amber') : v('text-muted') }}>
                {person?.is_watchlisted ? 'تحت المراقبة' : 'غير مراقب'}
              </span>
            </div>
          </div>

          {/* Blacklist Reason */}
          <SectionTitle icon={DocumentTextIcon} title="سبب الحظر" />
          <div className="p-4 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
            <p className="text-xs font-bold leading-relaxed" style={{ color: v('text-secondary') }}>
              {entry.reason || 'لا يوجد سبب محدد'}
            </p>
          </div>

          {/* Admin Info */}
          <SectionTitle icon={ShieldCheckIcon} title="معلومات الإدارة" />
          <div className="grid grid-cols-2 gap-3">
            <InfoCard label="أضيف بواسطة" value={entry.author?.name || 'المقر الرئيسي'} />
            <InfoCard label="تاريخ الحظر" value={entry.created_at ? new Date(entry.created_at).toLocaleDateString('ar-SY') : '—'} />
          </div>

          {person?.security_notes && (
            <>
              <SectionTitle icon={ExclamationTriangleIcon} title="ملاحظات أمنية" />
              <div className="p-4 rounded-2xl" style={{ backgroundColor: v('amber-bg'), border: `1px solid ${v('amber')}` }}>
                <p className="text-xs font-bold leading-relaxed" style={{ color: v('amber') }}>
                  {person.security_notes}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t flex items-center gap-3" style={{ borderColor: v('border') }}>
          <button onClick={onClose} className="flex-1 h-12 rounded-2xl vercel-button-secondary">
            <span className="meta-label">إغلاق</span>
          </button>
          <button onClick={() => { onRemoveClick(Number(entry.id)); }}
            className="flex-1 h-12 rounded-2xl flex items-center justify-center gap-2 transition-all"
            style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red')}`, color: v('red') }}>
            <UserMinusIcon className="w-4 h-4" />
            <span className="meta-label font-black">إزالة من القائمة</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Sub Components ─────────────────────────────────────────────── */
const SectionTitle: React.FC<{ icon: React.FC<any>; title: string }> = ({ icon: Icon, title }) => (
  <div className="flex items-center gap-2 pt-1">
    <Icon className="w-4 h-4" style={{ color: v('gold') }} />
    <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: v('gold') }}>{title}</span>
  </div>
);

const InfoCard: React.FC<{ label: string; value: string; mono?: boolean }> = ({ label, value, mono }) => (
  <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
    <div className="text-[9px] font-black uppercase tracking-widest mb-1 truncate" style={{ color: v('text-muted') }}>{label}</div>
    <div className={`text-xs font-black truncate ${mono ? 'font-mono' : ''}`} style={{ color: v('text-primary') }}>{value}</div>
  </div>
);

export default Blacklist;
