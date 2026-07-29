import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import Pagination from '../components/Pagination';
import api from '../lib/axios';
import {
  BellIcon,
  CheckCircleIcon,
  InboxArrowDownIcon,
  ArrowPathIcon,
  XMarkIcon,
  ArrowTopRightOnSquareIcon,
  CalendarIcon,
  TagIcon,
  ShieldCheckIcon,
  DocumentTextIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

type Notification = {
  id: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
  data?: Record<string, any>;
  notifiable_type?: string;
  notifiable_id?: number;
};

const typeLabels: Record<string, string> = {
  report: 'بلاغ جنائي',
  alert: 'تنبيه أمني',
  investigation: 'تحقيق',
  blacklist: 'قائمة سوداء',
  system: 'نظام',
};

const typeIcons: Record<string, React.FC<any>> = {
  report: DocumentTextIcon,
  alert: ShieldCheckIcon,
  investigation: DocumentTextIcon,
  blacklist: ShieldCheckIcon,
  system: BellIcon,
};

const getLinkedPath = (notification: Notification): string | null => {
  const d = notification.data || {};
  if (d.report_id) return `/reports/${d.report_id}`;
  if (d.investigation_id) return `/investigations/${d.investigation_id}`;
  if (d.person_id) return `/persons/${d.person_id}`;
  if (d.blacklist_id) return `/blacklist`;
  return null;
};

// ── Modal ─────────────────────────────────────────────────────────────────────
const NotificationModal: React.FC<{
  notification: Notification | null;
  onClose: () => void;
  onMarkRead: (id: number) => void;
}> = ({ notification, onClose, onMarkRead }) => {
  if (!notification) return null;

  const TypeIcon = typeIcons[notification.type] || BellIcon;
  const linkedPath = getLinkedPath(notification);
  const typeLabel = typeLabels[notification.type] || notification.type || 'عام';

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ backgroundColor: v('backdrop'), backdropFilter: 'blur(8px)' }}
        onClick={onClose}
      >
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 24 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="vercel-card w-full max-w-xl rounded-[2.5rem] border overflow-hidden shadow-2xl"
          style={{ borderColor: v('border') }}
          onClick={(e) => e.stopPropagation()}
          dir="rtl"
        >
          {/* Header */}
          <div
            className="px-5 pt-5 pb-4 md:px-8 md:pt-8 md:pb-6 flex items-start justify-between gap-4 border-b"
            style={{ borderColor: v('border'), background: `linear-gradient(to bottom right, var(--gold-glow), transparent)` }}
          >
            <div className="flex items-center gap-4">
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: v('bg-input'), border: `1px solid ${v('border-strong')}` }}
              >
                <TypeIcon className="w-7 h-7" style={{ color: v('gold') }} />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: v('gold'), opacity: 0.6 }}>
                  {typeLabel}
                </div>
                <h2 className="text-xl font-black leading-tight" style={{ color: v('text-primary') }}>
                  {notification.title}
                </h2>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl transition-colors hover:bg-[var(--bg-input)] shrink-0 mt-1"
              style={{ color: v('text-muted') }}
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Body */}
          <div className="p-5 md:p-8 space-y-6">
            {/* Message */}
            <div
              className="p-5 rounded-2xl text-base leading-loose font-medium"
              style={{ backgroundColor: v('bg-page'), border: `1px solid ${v('border')}`, color: v('text-secondary') }}
            >
              {notification.message}
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div
                className="p-4 rounded-2xl border flex items-center gap-3"
                style={{ backgroundColor: v('bg-input'), borderColor: v('border') }}
              >
                <TagIcon className="w-5 h-5 shrink-0" style={{ color: v('gold'), opacity: 0.6 }} />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: v('gold'), opacity: 0.5 }}>النوع</div>
                  <div className="text-sm font-black" style={{ color: v('text-primary') }}>{typeLabel}</div>
                </div>
              </div>

              <div
                className="p-4 rounded-2xl border flex items-center gap-3"
                style={{ backgroundColor: v('bg-input'), borderColor: v('border') }}
              >
                <CalendarIcon className="w-5 h-5 shrink-0" style={{ color: v('gold'), opacity: 0.6 }} />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: v('gold'), opacity: 0.5 }}>التاريخ</div>
                  <div className="text-sm font-black" style={{ color: v('text-primary') }}>
                    {new Date(notification.created_at).toLocaleString('ar-EG')}
                  </div>
                </div>
              </div>

              <div
                className="p-4 rounded-2xl border flex items-center gap-3"
                style={{ backgroundColor: v('bg-input'), borderColor: v('border') }}
              >
                <BellIcon className="w-5 h-5 shrink-0" style={{ color: v('gold'), opacity: 0.6 }} />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: v('gold'), opacity: 0.5 }}>الحالة</div>
                  <div
                    className="text-sm font-black"
                    style={{ color: notification.is_read ? v('text-muted') : v('gold') }}
                  >
                    {notification.is_read ? 'مقروءة' : 'جديدة غير مقروءة'}
                  </div>
                </div>
              </div>

              <div
                className="p-4 rounded-2xl border flex items-center gap-3"
                style={{ backgroundColor: v('bg-input'), borderColor: v('border') }}
              >
                <DocumentTextIcon className="w-5 h-5 shrink-0" style={{ color: v('gold'), opacity: 0.6 }} />
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest mb-0.5" style={{ color: v('gold'), opacity: 0.5 }}>المعرّف</div>
                  <div className="text-sm font-black font-mono" style={{ color: v('text-primary') }}>#{notification.id}</div>
                </div>
              </div>
            </div>

            {/* Extra Data */}
            {notification.data && Object.keys(notification.data).length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>بيانات إضافية</div>
                <div
                  className="p-4 rounded-2xl border font-mono text-xs leading-loose overflow-x-auto"
                  style={{ backgroundColor: v('bg-page'), borderColor: v('border'), color: v('text-secondary') }}
                >
                  {Object.entries(notification.data).map(([k, val]) => (
                    <div key={k}>
                      <span style={{ color: v('gold') }}>{k}</span>
                      <span style={{ color: v('text-muted') }}>: </span>
                      <span>{String(val)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div
            className="px-8 pb-8 flex flex-wrap items-center gap-3"
          >
            {linkedPath && (
              <Link
                to={linkedPath}
                onClick={onClose}
                className="vercel-button-primary flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black flex-1 justify-center"
              >
                <ArrowTopRightOnSquareIcon className="w-5 h-5" />
                عرض الملف المرتبط
              </Link>
            )}
            {!notification.is_read && (
              <button
                onClick={() => { onMarkRead(notification.id); onClose(); }}
                className="vercel-button-secondary flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black flex-1 justify-center"
              >
                <CheckCircleIcon className="w-5 h-5" />
                وضع مقروءة
              </button>
            )}
            <button
              onClick={onClose}
              className="vercel-button-ghost flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-black"
              style={{ color: v('text-muted') }}
            >
              إغلاق
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

// ── Main Page ─────────────────────────────────────────────────────────────────
const Notifications: React.FC = () => {
  usePageTitle('notifications');
  const [selected, setSelected] = useState<Notification | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data: paginationData, isLoading, refetch } = useQuery({
    queryKey: ['notifications', search, page],
    queryFn: async () => {
      const res = await api.get('/api/notifications', { params: { search: search || undefined, page } });
      return res.data;
    },
  });

  const notifications = (paginationData?.data as Notification[]) || [];
  const totalNotifications = paginationData?.total ?? notifications.length;

  const markRead = async (id: number) => {
    try {
      await api.put(`/api/notifications/${id}/read`);
      refetch();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      {/* Modal */}
      <NotificationModal
        notification={selected}
        onClose={() => setSelected(null)}
        onMarkRead={markRead}
      />

      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: v('gold') }} />
            <span className="meta-label" style={{ color: v('gold') }}>إشعارات أمنية مباشرة</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>لوحة الإشعارات</h1>
          <p className="meta-label font-bold" style={{ color: v('text-secondary') }}>
            تلقي الإشعارات المركزية لحالة التقارير، التنبيهات، ومتابعة الأحداث الحساسة.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => refetch()} className="vercel-button-secondary p-3 md:p-5 rounded-2xl">
            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <div className="vercel-card rounded-3xl px-5 py-4 md:px-8 md:py-6">
            <div className="text-sm uppercase tracking-[0.3em] meta-label" style={{ color: v('text-secondary') }}>إجمالي الإشعارات</div>
            <div className="text-4xl font-black" style={{ color: v('text-primary') }}>{totalNotifications}</div>
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="relative w-full md:max-w-md">
        <MagnifyingGlassIcon className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: v('text-muted') }} />
        <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="بحث في الإشعارات..."
          className="vercel-input w-full h-14 pr-14 rounded-2xl text-sm font-bold"
          style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('text-primary') }} />
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {isLoading ? (
          [...Array(4)].map((_, idx) => (
            <div key={idx} className="animate-pulse h-36 rounded-3xl bg-[var(--bg-card)] border border-[var(--border)]" />
          ))
        ) : notifications?.length === 0 ? (
          <div className="col-span-1 xl:col-span-2 vercel-card rounded-[3rem] p-12 md:p-24 text-center" style={{ color: v('text-secondary') }}>
            <InboxArrowDownIcon className="mx-auto mb-6 w-14 h-14" style={{ color: v('gold') }} />
            <p className="text-2xl font-black" style={{ color: v('text-primary') }}>لا توجد إشعارات جديدة</p>
            <p className="meta-label mt-3">ستظهر الإشعارات هنا فور وصولها من النظام المركزي.</p>
          </div>
        ) : (
          notifications!.map((notification) => {
            const TypeIcon = typeIcons[notification.type] || BellIcon;
            return (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                onClick={() => setSelected(notification)}
                className="vercel-card rounded-[2.5rem] border p-5 md:p-8 cursor-pointer group transition-all hover:border-[var(--gold)] hover:shadow-lg"
                style={{ borderColor: notification.is_read ? v('border') : v('gold') }}
              >
                {/* Card Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                      style={{ backgroundColor: v('bg-input'), border: `1px solid ${v('border-strong')}` }}
                    >
                      <TypeIcon className="w-5 h-5" style={{ color: v('gold') }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-black truncate group-hover:text-[var(--gold)] transition-colors" style={{ color: v('text-primary') }}>
                        {notification.title}
                      </h2>
                      <p className="text-sm leading-relaxed mt-1 line-clamp-2" style={{ color: v('text-secondary') }}>
                        {notification.message}
                      </p>
                    </div>
                  </div>
                  <span
                    className="meta-label rounded-2xl px-3 py-2 shrink-0 whitespace-nowrap"
                    style={{
                      backgroundColor: notification.is_read ? v('bg-sidebar') : v('gold'),
                      color: notification.is_read ? v('text-secondary') : v('text-on-gold'),
                    }}
                  >
                    {notification.is_read ? 'مقروءة' : 'جديدة'}
                  </span>
                </div>

                {/* Card Footer */}
                <div className="mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: v('border') }}>
                  <div className="flex items-center gap-4">
                    <div className="space-y-0.5">
                      <div className="meta-label uppercase tracking-[0.2em]" style={{ color: v('text-muted') }}>النوع</div>
                      <div className="text-sm font-black" style={{ color: v('text-primary') }}>{typeLabels[notification.type] || notification.type || 'عام'}</div>
                    </div>
                    <div className="w-px h-8" style={{ backgroundColor: v('border') }} />
                    <div className="space-y-0.5">
                      <div className="meta-label uppercase tracking-[0.2em]" style={{ color: v('text-muted') }}>الوصول</div>
                      <div className="text-sm font-black" style={{ color: v('text-primary') }}>
                        {new Date(notification.created_at).toLocaleString('ar-EG')}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {!notification.is_read && (
                      <button
                        onClick={(e) => { e.stopPropagation(); markRead(notification.id); }}
                        className="vercel-button-primary py-2.5 px-5 rounded-xl inline-flex items-center gap-2 text-xs"
                      >
                        <CheckCircleIcon className="w-4 h-4" />
                        وضع مقروءة
                      </button>
                    )}
                    <div
                      className="text-xs font-bold px-3 py-2.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ color: v('gold'), backgroundColor: v('gold-glow') }}
                    >
                      انقر للتفاصيل ←
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
      
      {/* Pagination */}
      {!isLoading && paginationData && (
        <Pagination
          currentPage={paginationData.current_page}
          totalPages={paginationData.last_page}
          totalItems={paginationData.total}
          perPage={paginationData.per_page}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};

export default Notifications;
