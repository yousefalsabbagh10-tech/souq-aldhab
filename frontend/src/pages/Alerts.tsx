import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BellAlertIcon,
  ShieldExclamationIcon,
  MapPinIcon,
  CheckBadgeIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  XMarkIcon,
  ChatBubbleBottomCenterTextIcon,
  IdentificationIcon,
  HashtagIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (n: string) => `var(--${n})`;

type AlertItem = {
  id: number | string;
  title: string;
  description: string;
  severity: 'critical' | 'warning' | 'info' | string;
  is_resolved: boolean;
  created_at: string;
  triggered_by_report?: { id?: number | string; report_number?: string };
  alertable?: { name?: string; full_name?: string };
  alertable_type?: string;
  resolution_notes?: string;
};

const Alerts: React.FC = () => {
  usePageTitle('alerts');
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [resolvingId, setResolvingId] = useState<number | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const fetchAlerts = async () => {
    try {
      const res = await api.get('/api/alerts');
      setAlerts(res.data.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAlerts(); }, []);

  const handleResolve = async (id: number) => {
    if (!resolutionNote) return alert('يرجى إدخال ملاحظات الحل');
    try {
      await api.put(`/api/alerts/${id}/resolve`, { resolution_notes: resolutionNote });
      setResolvingId(null); setResolutionNote('');
      fetchAlerts();
    } catch (err) { console.error(err); }
  };

  /* Severity → border/bg class helpers */
  const cardStyle = (severity: string, resolved: boolean): React.CSSProperties => {
    if (resolved) return { opacity: 0.55 };
    if (severity === 'critical') return { borderColor: v('red'), boxShadow: `0 0 40px ${v('red-bg')}` };
    if (severity === 'warning')  return { borderColor: v('border-strong') };
    return {};
  };

  const iconStyle = (severity: string, resolved: boolean): React.CSSProperties => {
    if (resolved) return { backgroundColor: v('bg-card'),  color: v('text-muted') };
    if (severity === 'critical') return { backgroundColor: v('red'),  color: '#fff', boxShadow: `0 0 20px ${v('red-bg')}` };
    if (severity === 'warning')  return { backgroundColor: v('gold'), color: v('text-on-gold'), boxShadow: `0 0 20px ${v('gold-dim')}` };
    return { backgroundColor: v('gold-glow'), color: v('gold') };
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
      <div className="relative">
        <ArrowPathIcon className="w-12 h-12 animate-spin" style={{ color: v('gold') }} />
        <div className="absolute inset-0 blur-2xl animate-pulse" style={{ backgroundColor: v('gold-glow') }} />
      </div>
      <span className="meta-label" style={{ color: v('text-muted') }}>جاري جلب التنبيهات الأمنية...</span>
    </div>
  );

  const activeAlerts = alerts.filter(a => !a.is_resolved);
  const filtered = search
    ? alerts.filter(a => a.title.toLowerCase().includes(search.toLowerCase()) || a.description.toLowerCase().includes(search.toLowerCase()))
    : alerts;

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 pb-32 px-2" dir="rtl">

      {/* Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: v('red') }} />
            <span className="meta-label" style={{ color: v('red') }}>Intelligence Feed</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>
            مركز التنبيهات الاستخباراتية
          </h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed"
            style={{ color: v('text-muted') }}>
            مراقبة الأنماط الجنائية اللحظية والتحذيرات الأمنية الاستراتيجية في سوق الذهب
          </p>
        </div>

        {/* Stats Counter */}
        <div className="flex items-center gap-4">
          <div className="px-4 py-3 md:px-7 md:py-4 rounded-2xl border flex items-center gap-6"
            style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }}>
            <div>
              <div className="meta-label" style={{ color: v('text-muted') }}>Active Threats</div>
              <div className="text-2xl font-black tracking-tighter" style={{ color: v('red') }}>{activeAlerts.length}</div>
            </div>
            <div className="w-px h-8" style={{ backgroundColor: v('border') }} />
            <div>
              <div className="meta-label" style={{ color: v('text-muted') }}>Resolved</div>
              <div className="text-2xl font-black tracking-tighter" style={{ color: v('emerald') }}>
                {alerts.length - activeAlerts.length}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="relative w-full md:max-w-md">
        <MagnifyingGlassIcon className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: v('text-muted') }} />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="بحث في التنبيهات..."
          className="vercel-input w-full h-14 pr-14 rounded-2xl text-sm font-bold"
          style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('text-primary') }} />
      </div>

      {/* Alerts List */}
      <div className="space-y-5">
        <AnimatePresence mode="popLayout">
          {filtered.map((alert, idx) => (
            <motion.div layout key={alert.id}
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="vercel-card p-5 md:p-8 group relative overflow-hidden"
              style={cardStyle(alert.severity, alert.is_resolved)}>

              <div className="flex flex-col lg:flex-row items-start justify-between gap-8">
                <div className="flex flex-col md:flex-row gap-6 flex-1">

                  {/* Icon */}
                  <div className="p-4 rounded-2xl self-start transition-transform duration-400 group-hover:scale-110 group-hover:rotate-3"
                    style={iconStyle(alert.severity, alert.is_resolved)}>
                    {alert.severity === 'critical'
                      ? <ShieldExclamationIcon className="w-7 h-7" />
                      : alert.severity === 'warning'
                        ? <ExclamationTriangleIcon className="w-7 h-7" />
                        : <BellAlertIcon className="w-7 h-7" />}
                  </div>

                  {/* Content */}
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="text-base md:text-xl font-black tracking-tight" style={{ color: v('text-primary') }}>
                        {alert.title}
                      </h3>
                      <span className="px-3 py-1 rounded-full meta-label border"
                        style={alert.is_resolved
                          ? { backgroundColor: v('emerald-bg'), color: v('emerald'), borderColor: v('emerald-bg') }
                          : alert.severity === 'critical'
                            ? { backgroundColor: v('red-bg'), color: v('red'), borderColor: v('red-bg') }
                            : { backgroundColor: v('gold-glow'), color: v('gold'), borderColor: v('border') }}>
                        {alert.is_resolved ? 'تنبيه معالج' : `تنبيه ${alert.severity === 'critical' ? 'حرج' : 'متوسط'}`}
                      </span>
                    </div>

                    <p className="text-sm font-medium leading-relaxed" style={{ color: v('text-secondary') }}>
                      {alert.description}
                    </p>

                    {/* Meta */}
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg" style={{ backgroundColor: v('gold-glow') }}>
                          <ClockIcon className="w-3.5 h-3.5" style={{ color: v('gold') }} />
                        </div>
                        <span className="meta-label" style={{ color: v('text-muted') }}>
                          {new Date(alert.created_at).toLocaleString('ar-SY')}
                        </span>
                      </div>

                      {alert.triggered_by_report && (
                        <div className="flex items-center gap-2 cursor-pointer"
                          onClick={() => navigate(`/reports/${alert.triggered_by_report.id}`)}>
                          <div className="p-1.5 rounded-lg" style={{ backgroundColor: v('gold-glow') }}>
                            <HashtagIcon className="w-3.5 h-3.5" style={{ color: v('gold') }} />
                          </div>
                          <span className="meta-label hover:underline"
                            style={{ color: v('gold') }}>
                            تقرير: {alert.triggered_by_report.report_number}
                          </span>
                        </div>
                      )}

                      {alert.alertable && (
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg" style={{ backgroundColor: v('blue-bg') }}>
                            {alert.alertable_type?.includes('Shop')
                              ? <MapPinIcon className="w-3.5 h-3.5 text-blue-500" />
                              : <IdentificationIcon className="w-3.5 h-3.5 text-blue-500" />}
                          </div>
                          <span className="meta-label text-blue-500">
                            {alert.alertable.name || alert.alertable.full_name}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Resolve Action */}
                {!alert.is_resolved && (
                  <div className="w-full lg:w-auto self-stretch lg:self-center">
                    <AnimatePresence mode="wait">
                      {resolvingId === alert.id ? (
                        <motion.div key="form"
                          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                          className="space-y-4 w-full lg:w-[320px] p-4 md:p-6 rounded-2xl border"
                          style={{ backgroundColor: v('bg-card'), borderColor: v('border-strong'), boxShadow: v('shadow-lg') }}>
                          <div className="flex items-center justify-between">
                            <span className="meta-label" style={{ color: v('gold') }}>
                              ملاحظات الإغلاق
                            </span>
                            <button onClick={() => setResolvingId(null)}
                              className="p-1.5 rounded-full transition-colors"
                              style={{ color: v('text-muted') }}>
                              <XMarkIcon className="w-4 h-4" />
                            </button>
                          </div>
                          <textarea className="vercel-input text-sm min-h-[100px] w-full p-4 resize-none rounded-xl"
                            placeholder="أدخل تفاصيل الإجراء المتخذ..."
                            value={resolutionNote} onChange={e => setResolutionNote(e.target.value)} autoFocus />
                          <div className="flex gap-3">
                            <button onClick={() => handleResolve(alert.id)}
                              className="vercel-button-primary flex-1 py-3"><span className="meta-label">اعتماد الحل</span></button>
                            <button onClick={() => setResolvingId(null)}
                              className="vercel-button-secondary py-3 px-5"><span className="meta-label">تراجع</span></button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.button key="btn"
                          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                          onClick={() => setResolvingId(alert.id)}
                          className="vercel-button-secondary w-full lg:w-auto px-8 py-4 flex items-center justify-center gap-3 rounded-2xl">
                          <CheckBadgeIcon className="w-5 h-5" />
                          <span className="meta-label">إغلاق الملف الأمني</span>
                        </motion.button>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* Resolution Note */}
              {alert.is_resolved && alert.resolution_notes && (
                <div className="mt-6 p-5 rounded-xl border flex gap-4"
                  style={{ backgroundColor: v('emerald-bg'), borderColor: v('emerald-bg') }}>
                  <ChatBubbleBottomCenterTextIcon className="w-5 h-5 shrink-0" style={{ color: v('emerald') }} />
                  <div>
                    <span className="meta-label block mb-1" style={{ color: v('emerald') }}>
                      القرار المتخذ:
                    </span>
                    <p className="text-xs font-medium" style={{ color: v('text-secondary') }}>
                      {alert.resolution_notes}
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {(search ? filtered : alerts).length === 0 && (
          <div className="vercel-card p-12 md:p-28 text-center space-y-6 rounded-3xl">
            <div className="relative inline-block">
              <CheckCircleIcon className="w-20 h-20 mx-auto" style={{ color: v('border-strong') }} />
              <div className="absolute inset-0 blur-3xl animate-pulse" style={{ backgroundColor: v('emerald-bg') }} />
            </div>
            <div className="space-y-2">
              <div className="text-lg md:text-2xl font-black tracking-tighter" style={{ color: v('text-primary') }}>
                النظام في حالة استقرار أمني
              </div>
              <p className="text-sm font-medium max-w-sm mx-auto" style={{ color: v('text-secondary') }}>
                لا توجد تهديدات نشطة أو تنبيهات تتطلب تدخل الوحدات الميدانية حالياً.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Alerts;
