import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BriefcaseIcon, MagnifyingGlassIcon, ShieldCheckIcon, PlusIcon,
  ArrowPathIcon, ChevronRightIcon, CalendarDaysIcon, DocumentTextIcon,
  UserCircleIcon, HashtagIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (n: string) => `var(--${n})`;

/* Status colour map (theme-aware CSS variables only) */
const statusStyle = (s: string): React.CSSProperties => {
  switch (s) {
    case 'open':        return { color: v('blue'), backgroundColor: v('blue-bg'), borderColor: v('blue-bg') };
    case 'in_progress': return { color: v('amber'),  backgroundColor: v('amber-bg'),           borderColor: v('amber-bg') };
    case 'closed':      return { color: v('emerald'), backgroundColor: v('emerald-bg'),         borderColor: v('emerald-bg') };
    default:            return { color: v('text-muted'), backgroundColor: v('gold-glow'),       borderColor: v('border') };
  }
};
const statusLabel = (s: string) =>
  s === 'open' ? 'قضية مفتوحة' : s === 'in_progress' ? 'قيد التحقيق' : s === 'closed' ? 'ملف مغلق' : 'معلق';

const priorityStyle = (p: string): React.CSSProperties => {
  switch (p) {
    case 'urgent': return { color: v('red'),   backgroundColor: v('red-bg'),   borderColor: v('red-bg')   };
    case 'high':   return { color: v('red'), backgroundColor: v('red-bg'), borderColor: v('red-bg') };
    case 'medium': return { color: v('amber'), backgroundColor: v('amber-bg'), borderColor: v('amber-bg') };
    default:       return { color: v('text-muted'), backgroundColor: v('gold-glow'), borderColor: v('border') };
  }
};
const priorityLabel = (p: string) =>
  p === 'urgent' ? 'عاجل جداً' : p === 'high' ? 'أولوية عالية' : p === 'medium' ? 'أولوية متوسطة' : 'عادي';

const Investigations: React.FC = () => {
  usePageTitle('investigations');
  const navigate = useNavigate();
  const [search, setSearch]             = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const { data: investigations, isLoading, refetch } = useQuery({
    queryKey: ['investigations', search, statusFilter],
    queryFn: async () => {
      const res = await api.get('/api/investigations', {
        params: { search: search || undefined, status: statusFilter !== 'all' ? statusFilter : undefined }
      });
      return res.data.data;
    }
  });

  const filterTabs = [
    { key: 'all',         label: 'الكل' },
    { key: 'open',        label: 'مفتوحة' },
    { key: 'in_progress', label: 'قيد التحقيق' },
    { key: 'closed',      label: 'أرشيف' },
  ];

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 pb-32 px-4" dir="rtl">

      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: v('gold') }} />
            <span className="meta-label" style={{ color: v('gold') }}>
              Criminal Investigations Unit
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>
            وحدة التحقيقات الجنائية
          </h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed"
            style={{ color: v('text-muted') }}>
            إدارة القضايا الاستراتيجية والتحقيقات المركزية والرقابة الفنية على سوق الذهب
          </p>
        </div>

        <motion.button whileHover={{ scale: 1.02, y: -1 }} whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/investigations/create')}
          className="vercel-button-primary flex items-center gap-3 py-3.5 px-8 rounded-2xl group">
          <PlusIcon className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          <span className="meta-label">فتح ملف تحقيق جديد</span>
        </motion.button>
      </header>

      {/* Filters Bar */}
      <div className="vercel-card p-3 md:p-4 rounded-2xl flex flex-col lg:flex-row gap-3 items-stretch">
        {/* Search */}
        <div className="flex-1 relative group">
          <MagnifyingGlassIcon className="w-4 h-4 absolute right-5 top-1/2 -translate-y-1/2 transition-colors duration-300"
            style={{ color: v('text-muted') }} />
          <input type="text" placeholder="البحث برقم الملف أو العنوان..."
            className="vercel-input w-full pr-12 py-3 text-sm"
            value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Status Tabs */}
        <div className="flex items-center gap-2 p-1.5 rounded-xl border"
          style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
          {filterTabs.map(tab => (
            <button key={tab.key} onClick={() => setStatusFilter(tab.key)}
              className="px-5 py-2 rounded-lg meta-label uppercase tracking-widest transition-all duration-300"
              style={statusFilter === tab.key
                ? { backgroundColor: v('gold'), color: v('text-on-gold'), boxShadow: `0 0 16px ${v('gold-dim')}` }
                : { color: v('text-secondary') }}>
              {tab.label}
            </button>
          ))}
          <div className="w-px h-5 mx-1" style={{ backgroundColor: v('border') }} />
          <button onClick={() => refetch()}
            className="p-2 rounded-lg transition-all"
            style={{ color: v('gold'), backgroundColor: v('gold-glow') }}>
            <ArrowPathIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* List */}
      <div className="space-y-4">
        <AnimatePresence mode="popLayout">
          {isLoading
            ? [...Array(4)].map((_, i) => (
                <div key={i} className="h-36 rounded-2xl animate-pulse"
                  style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }} />
              ))
            : investigations?.map((item: any, idx: number) => (
                <motion.div key={item.id}
                  initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}>
                  <Link to={`/investigations/${item.id}`} className="group block">
                    <div className="vercel-card p-4 md:p-7 rounded-2xl flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-8 transition-all duration-300"
                      style={{ borderColor: v('border') }}
                      onMouseEnter={e => (e.currentTarget as HTMLElement).style.borderColor = v('border-strong')}
                      onMouseLeave={e => (e.currentTarget as HTMLElement).style.borderColor = v('border')}>

                      <div className="flex items-start lg:items-center gap-7 flex-1">
                        {/* Status Icon */}
                        <div className="w-12 h-12 md:w-16 md:h-16 rounded-2xl flex items-center justify-center border shrink-0 transition-all duration-400 group-hover:scale-110 group-hover:rotate-3"
                          style={statusStyle(item.status)}>
                          <BriefcaseIcon className="w-8 h-8" />
                        </div>

                        <div className="space-y-3 flex-1">
                          {/* Tags */}
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg border"
                              style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), color: v('gold') }}>
                              <HashtagIcon className="w-3 h-3" />
                              <span className="meta-label font-mono uppercase tracking-widest">{item.case_number}</span>
                            </div>

                            <span className="px-3 py-1 rounded-lg meta-label uppercase tracking-widest border"
                              style={priorityStyle(item.priority)}>
                              {priorityLabel(item.priority)}
                            </span>

                            {item.is_confidential && (
                              <span className="px-3 py-1 rounded-lg meta-label uppercase tracking-widest"
                                style={{ backgroundColor: v('red-bg'), color: v('red'), borderColor: v('red-bg') }}>
                                سري للغاية
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <h3 className="text-base md:text-xl font-black tracking-tight transition-colors duration-300"
                            style={{ color: v('text-primary') }}
                            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = v('gold')}
                            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = v('text-primary')}>
                            {item.title}
                          </h3>

                          {/* Meta */}
                          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                            {[
                              { icon: <UserCircleIcon className="w-3.5 h-3.5" />, text: `المسؤول: ${item.assigned_to?.name || 'غير معين'}` },
                              { icon: <DocumentTextIcon className="w-3.5 h-3.5" />, text: `${item.reports_count || 0} بلاغات` },
                              { icon: <CalendarDaysIcon className="w-3.5 h-3.5" />, text: new Date(item.opened_at).toLocaleDateString('ar-SY') },
                            ].map(({ icon, text }) => (
                              <div key={text} className="flex items-center gap-1.5 meta-label uppercase tracking-widest"
                                style={{ color: v('text-muted') }}>
                                {icon}{text}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Status Badge + Arrow */}
                      <div className="flex lg:flex-col items-center lg:items-end justify-between gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 shrink-0"
                        style={{ borderColor: v('border') }}>
                        <span className="px-6 py-2.5 rounded-xl meta-label uppercase tracking-widest border"
                          style={statusStyle(item.status)}>
                          {statusLabel(item.status)}
                        </span>

                        <div className="flex items-center gap-2 meta-label uppercase tracking-widest transition-all duration-400 group-hover:-translate-x-2"
                          style={{ color: v('gold') }}>
                          <span>عرض التفاصيل</span>
                          <ChevronRightIcon className="w-4 h-4 rotate-180" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))
          }
        </AnimatePresence>

        {/* Empty State */}
        {!isLoading && investigations?.length === 0 && (
          <div className="vercel-card p-12 md:p-28 text-center space-y-6 rounded-2xl">
            <div className="relative inline-block">
              <ShieldCheckIcon className="w-20 h-20 mx-auto" style={{ color: v('border-strong') }} />
              <div className="absolute inset-0 blur-3xl animate-pulse" style={{ backgroundColor: v('gold-glow') }} />
            </div>
            <div className="space-y-2">
              <div className="text-lg md:text-xl font-black tracking-tighter" style={{ color: v('text-primary') }}>
                قاعدة بيانات التحقيقات فارغة
              </div>
              <p className="text-sm font-medium max-w-sm mx-auto" style={{ color: v('text-secondary') }}>
                لا توجد قضايا تحقيق نشطة حالياً. كافة المؤشرات مستقرة.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Investigations;
