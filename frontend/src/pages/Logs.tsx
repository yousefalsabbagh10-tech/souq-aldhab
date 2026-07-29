import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/axios';
import {
  ClipboardDocumentListIcon,
  UserIcon,
  CalendarIcon,
  ArrowPathIcon,
  ComputerDesktopIcon,
  ShieldCheckIcon,
  ClockIcon,
  HashtagIcon,
  IdentificationIcon,
  XMarkIcon,
  DocumentTextIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  TrashIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import Pagination from '../components/Pagination';

import { usePageTitle } from '../hooks/usePageTitle';
const v = (name: string) => `var(--${name})`;

const Logs: React.FC = () => {
  usePageTitle('logs');
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data: paginationData, isLoading, refetch } = useQuery({
    queryKey: ['activity-logs', search, page],
    queryFn: async () => {
      const res = await api.get('/api/logs', { params: { search: search || undefined, page } });
      return res.data;
    }
  });

  const logs = paginationData?.data || [];

  const getEventConfig = (event: string) => {
    switch (event) {
      case 'created':
        return {
          label: 'إنشاء',
          color: v('emerald'),
          bg: v('emerald-bg'),
          border: v('emerald-border'),
          icon: CheckCircleIcon,
        };
      case 'updated':
        return {
          label: 'تحديث',
          color: v('gold'),
          bg: v('gold-glow'),
          border: v('amber-border'),
          icon: ExclamationCircleIcon,
        };
      case 'deleted':
        return {
          label: 'حذف',
          color: v('red'),
          bg: v('red-bg'),
          border: v('red-border'),
          icon: TrashIcon,
        };
      default:
        return {
          label: event,
          color: v('text-secondary'),
          bg: v('bg-sidebar'),
          border: v('border'),
          icon: ClipboardDocumentListIcon,
        };
    }
  };

  const getModelLabel = (type?: string) => {
    if (!type) return 'غير معروف';
    const model = type.split('\\').pop() || '';
    const labels: Record<string, string> = {
      'Person': 'شخص',
      'Blacklist': 'قائمة سوداء',
      'PoliceStation': 'مركز شرطة',
      'Report': 'بلاغ',
      'StolenItem': 'عنصر مسروق',
      'Investigation': 'تحقيق',
      'Alert': 'تنبيه',
      'Shop': 'محل',
      'User': 'مستخدم',
    };
    return labels[model] || model;
  };

  const formatDescription = (log: any) => {
    const subject = getModelLabel(log.subject_type);
    const causer = log.causer?.name || 'نظام الرقابة المركزي';

    switch (log.description) {
      case 'created': return `تم إنشاء ${subject} جديد بواسطة ${causer}`;
      case 'updated': return `تم تعديل بيانات ${subject} بواسطة ${causer}`;
      case 'deleted': return `تم حذف ${subject} بواسطة ${causer}`;
      default: return log.description;
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 pb-32 px-4" dir="rtl">

      {/* ── Header ── */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: v('emerald') }} />
            <span className="meta-label" style={{ color: v('emerald') }}>نظام الرقابة نشط</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>سجل التدقيق والمراجعة</h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed" style={{ color: v('text-muted') }}>
            مراقبة جميع العمليات في النظام مع تسجيل تفصيلي للمسؤولين والتوقيت
          </p>
        </div>

        <div className="flex items-center gap-4">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
            onClick={() => refetch()}
            className="vercel-button-secondary h-11 w-11 p-0 flex items-center justify-center">
            <ArrowPathIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </motion.button>
          <div className="vercel-card rounded-3xl px-8 py-3 md:py-5">
            <div className="text-[10px] font-black uppercase tracking-widest" style={{ color: v('text-muted') }}>إجمالي السجلات</div>
            <div className="text-3xl font-black" style={{ color: v('text-primary') }}>{paginationData?.total ?? 0}</div>
          </div>
        </div>
      </header>

      {/* ── Stats ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {[
          {
            icon: ShieldCheckIcon,
            label: 'العمليات',
            value: paginationData?.total ?? 0,
            desc: 'إجمالي العمليات المسجلة',
            color: v('gold'),
            bg: v('gold-glow'),
          },
          {
            icon: CheckCircleIcon,
            label: 'الإنشاءات',
            value: paginationData?.total ?? 0,
            desc: 'سجلات الإنشاء',
            color: v('emerald'),
            bg: v('emerald-bg'),
          },
          {
            icon: ExclamationCircleIcon,
            label: 'التحديثات',
            value: paginationData?.total ?? 0,
            desc: 'سجلات التحديث',
            color: v('amber'),
            bg: v('amber-bg'),
          },
        ].map((stat, i) => (
          <div key={i} className="vercel-card p-4 md:p-6 rounded-3xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: stat.bg, color: stat.color }}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="text-[10px] font-black uppercase tracking-widest" style={{ color: v('text-muted') }}>{stat.label}</div>
              <div className="text-2xl font-black" style={{ color: v('text-primary') }}>{stat.value}</div>
              <div className="meta-label" style={{ color: stat.color, opacity: 0.7 }}>{stat.desc}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Search ── */}
      <div className="relative w-full md:max-w-md">
        <MagnifyingGlassIcon className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: v('text-muted') }} />
        <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="بحث في السجلات..."
          className="vercel-input w-full h-14 pr-14 rounded-2xl text-sm font-bold"
          style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('text-primary') }} />
      </div>

      {/* ── Logs List ── */}
      <div className="space-y-3">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse h-24 rounded-3xl" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }} />
          ))
        ) : logs?.length === 0 ? (
          <div className="vercel-card rounded-3xl p-12 md:p-24 text-center">
            <div className="w-20 h-20 mx-auto mb-6 rounded-3xl flex items-center justify-center"
              style={{ backgroundColor: v('gold-glow') }}>
              <ClipboardDocumentListIcon className="w-10 h-10" style={{ color: v('gold') }} />
            </div>
            <p className="text-2xl font-black" style={{ color: v('text-primary') }}>لا توجد سجلات</p>
            <p className="meta-label mt-3" style={{ color: v('text-muted') }}>لم يتم رصد أي عمليات رقابية حتى الآن</p>
          </div>
        ) : (
          logs?.map((log: any, i: number) => {
            const config = getEventConfig(log.description);
            const EventIcon = config.icon;

            return (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelectedLog(log)}
                className="vercel-card rounded-3xl p-4 md:p-6 flex items-center gap-6 cursor-pointer group transition-all hover:shadow-lg"
                style={{ borderColor: v('border'), boxShadow: `0 0 0 1px ${v('border')}` }}
              >
                {/* Event Icon */}
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all group-hover:scale-110"
                  style={{ backgroundColor: config.bg, border: `1px solid ${config.border}`, color: config.color }}>
                  <EventIcon className="w-5 h-5" />
                </div>

                {/* Main Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest"
                      style={{ backgroundColor: config.bg, color: config.color, border: `1px solid ${config.border}` }}>
                      {config.label}
                    </span>
                    <span className="px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-widest"
                      style={{ backgroundColor: v('bg-sidebar'), color: v('text-muted'), border: `1px solid ${v('border')}` }}>
                      {getModelLabel(log.subject_type)}
                    </span>
                  </div>
                  <p className="text-sm font-black mt-2 truncate" style={{ color: v('text-primary') }}>
                    {formatDescription(log)}
                  </p>
                </div>

                {/* User */}
                <div className="hidden md:flex items-center gap-3 shrink-0">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}`, color: v('gold') }}>
                    <UserIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black" style={{ color: v('text-primary') }}>{log.causer?.name || 'النظام'}</div>
                    <div className="meta-label" style={{ color: v('text-muted') }}>مسؤول</div>
                  </div>
                </div>

                {/* Date */}
                <div className="hidden lg:flex flex-col items-end gap-1 shrink-0">
                  <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: v('gold') }}>
                    <CalendarIcon className="w-3.5 h-3.5" />
                    {new Date(log.created_at).toLocaleDateString('ar-SY')}
                  </div>
                  <div className="flex items-center gap-1.5 meta-label" style={{ color: v('text-muted') }}>
                    <ClockIcon className="w-3 h-3" />
                    {new Date(log.created_at).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                {/* Ref */}
                <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl shrink-0"
                  style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                  <HashtagIcon className="w-3 h-3" style={{ color: v('text-muted') }} />
                  <span className="text-[10px] font-black font-mono" style={{ color: v('text-muted') }}>#{log.subject_id}</span>
                </div>
              </motion.div>
            );
          })
        )}

        {paginationData && paginationData.last_page > 1 && (
          <Pagination
            currentPage={paginationData.current_page}
            totalPages={paginationData.last_page}
            totalItems={paginationData.total}
            perPage={paginationData.per_page}
            onPageChange={setPage}
          />
        )}
      </div>

      {/* ── Detail Modal ── */}
      <AnimatePresence>
        {selectedLog && (
          <LogDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />
        )}
      </AnimatePresence>
    </div>
  );
};

/* ── Log Detail Modal ───────────────────────────────────────────── */
const LogDetailModal: React.FC<{ log: any; onClose: () => void }> = ({ log, onClose }) => {
  const getModelLabel = (type?: string) => {
    if (!type) return 'غير معروف';
    const model = type.split('\\').pop() || '';
    const labels: Record<string, string> = {
      'Person': 'شخص', 'Blacklist': 'قائمة سوداء', 'PoliceStation': 'مركز شرطة',
      'Report': 'بلاغ', 'StolenItem': 'عنصر مسروق', 'Investigation': 'تحقيق',
      'Alert': 'تنبيه', 'Shop': 'محل', 'User': 'مستخدم',
    };
    return labels[model] || model;
  };

  const getEventConfig = (event: string) => {
    switch (event) {
      case 'created': return { label: 'إنشاء', color: v('emerald'), bg: v('emerald-bg'), border: v('emerald-border') };
      case 'updated': return { label: 'تحديث', color: v('gold'), bg: v('gold-glow'), border: v('amber-border') };
      case 'deleted': return { label: 'حذف', color: v('red'), bg: v('red-bg'), border: v('red-border') };
      default: return { label: event, color: v('text-secondary'), bg: v('bg-sidebar'), border: v('border') };
    }
  };

  const config = getEventConfig(log.description);
  const attrs = log.properties?.attributes || {};
  const oldVals = log.properties?.old || {};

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
          style={{ borderColor: v('border'), background: `linear-gradient(135deg, ${config.bg}, transparent 70%)` }}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: config.bg, border: `1px solid ${config.border}`, color: config.color }}>
              <ClipboardDocumentListIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest mb-0.5" style={{ color: config.color }}>
                تفاصيل السجل #{log.id}
              </div>
              <h2 className="text-sm font-black leading-tight" style={{ color: v('text-primary') }}>
                {config.label} — {getModelLabel(log.subject_type)}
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

          {/* Event Badge */}
          <div className="p-4 rounded-2xl flex items-center gap-3"
            style={{ backgroundColor: config.bg, border: `1px solid ${config.border}` }}>
            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: config.color }} />
            <span className="text-sm font-black" style={{ color: config.color }}>{config.label}</span>
            <span className="text-xs" style={{ color: v('text-muted') }}>—</span>
            <span className="text-sm font-black" style={{ color: v('text-primary') }}>{getModelLabel(log.subject_type)}</span>
          </div>

          {/* IDs */}
          <div className="grid grid-cols-2 gap-3">
            <InfoBox label="رقم السجل" value={`#${log.id}`} mono />
            <InfoBox label="رقم النموذج" value={`#${log.subject_id}`} mono />
          </div>

          {/* User */}
          <div className="p-4 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
            <div className="text-[9px] font-black uppercase tracking-widest mb-2" style={{ color: v('gold'), opacity: 0.6 }}>المسؤول</div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}`, color: v('gold') }}>
                <UserIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-black" style={{ color: v('text-primary') }}>{log.causer?.name || 'النظام المركزي'}</div>
                <div className="meta-label" style={{ color: v('text-muted') }}>Security Auditor</div>
              </div>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-3">
            <InfoBox label="التاريخ" value={new Date(log.created_at).toLocaleDateString('ar-SY', { dateStyle: 'full' })} icon={CalendarIcon} />
            <InfoBox label="الوقت" value={new Date(log.created_at).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} icon={ClockIcon} />
          </div>

          {/* IP */}
          <InfoBox label="عنوان IP" value={log.properties?.ip || '127.0.0.1'} icon={ComputerDesktopIcon} mono />

          {/* New Values */}
          {Object.keys(attrs).length > 0 && (
            <>
              <div className="flex items-center gap-2 pt-1">
                <DocumentTextIcon className="w-4 h-4" style={{ color: v('gold') }} />
                <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: v('gold') }}>
                  {log.description === 'created' ? 'البيانات المُنشأة' : 'القيم الجديدة'}
                </span>
              </div>
              <div className="p-4 rounded-2xl space-y-2" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                {Object.entries(attrs).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: v('gold') }}>{key}</span>
                    <span className="text-xs font-black" style={{ color: v('text-primary') }}>{String(val)}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Old Values */}
          {log.description === 'updated' && Object.keys(oldVals).length > 0 && (
            <>
              <div className="flex items-center gap-2 pt-1">
                <ArrowRightIcon className="w-4 h-4" style={{ color: v('red') }} />
                <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: v('red') }}>القيم القديمة</span>
              </div>
              <div className="p-4 rounded-2xl space-y-2" style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red-border')}` }}>
                {Object.entries(oldVals).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: v('red') }}>{key}</span>
                    <span className="text-xs font-black" style={{ color: v('text-primary') }}>{String(val)}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t" style={{ borderColor: v('border') }}>
          <button onClick={onClose} className="w-full h-12 rounded-2xl vercel-button-secondary">
            <span className="meta-label">إغلاق</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ── Reusable Info Box ──────────────────────────────────────────── */
const InfoBox: React.FC<{
  label: string;
  value: string;
  icon?: React.FC<any>;
  mono?: boolean;
}> = ({ label, value, icon: Icon, mono }) => (
  <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
    <div className="text-[9px] font-black uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>{label}</div>
    <div className="flex items-center gap-1.5 text-xs font-black" style={{ color: v('text-primary') }}>
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold') }} />}
      <span className={`truncate ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  </div>
);

export default Logs;
