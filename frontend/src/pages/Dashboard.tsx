import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheckIcon,
  BuildingStorefrontIcon,
  UserGroupIcon,
  ChartBarIcon,
  BellAlertIcon,
  ArrowPathIcon,
  BriefcaseIcon,
  ClipboardDocumentListIcon,
  ChevronRightIcon,
  NoSymbolIcon,
  CpuChipIcon,
  WifiIcon,
  ExclamationTriangleIcon,
  FingerPrintIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { useThemeStore } from '../store/useThemeStore';

import { usePageTitle } from '../hooks/usePageTitle';
import { v } from '../lib/utils';

const Dashboard: React.FC = () => {
  usePageTitle('dashboard');
  const [isMounted, setIsMounted] = useState(false);
  const { theme } = useThemeStore();

  useEffect(() => { setIsMounted(true); }, []);

  const { data: stats, isLoading: statsLoading, isError: statsError, error: statsErrorObj, refetch } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => { const res = await api.get('/api/dashboard/stats'); return res.data; },
    retry: 1,
    refetchInterval: 30000,
  });
  const { data: recentAlerts, isLoading: alertsLoading } = useQuery({
    queryKey: ['dashboard-recent-alerts'],
    queryFn: async () => { const res = await api.get('/api/dashboard/recent-alerts'); return res.data; },
    retry: 1,
    refetchInterval: 30000,
  });
  const { data: trends, isLoading: trendsLoading } = useQuery({
    queryKey: ['dashboard-trends'],
    queryFn: async () => { const res = await api.get('/api/dashboard/trends'); return res.data; },
    retry: 1,
    refetchInterval: 60000,
  });
  const { data: highRiskPersons } = useQuery({
    queryKey: ['dashboard-high-risk'],
    queryFn: async () => { const res = await api.get('/api/dashboard/high-risk'); return res.data; },
    retry: 1,
    refetchInterval: 60000,
  });

  // Safe data processing to prevent NaN in charts
  const safeTrends = (trends || []).map((t: any) => ({
    month: t.month || '',
    count: Number(t.count) || 0,
  }));

  const safeStatusDistribution = (stats?.status_distribution || []).map((s: any) => ({
    name: s.name || '',
    value: Number(s.value) || 0,
  }));

  // Check if error is auth-related (401) vs connection error
  const isAuthError = statsErrorObj && (statsErrorObj as any)?.response?.status === 401;
  const isConnectionError = statsError && !isAuthError;

  /* Loading */
  if (statsLoading || alertsLoading || trendsLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
        <div className="relative">
          <div className="w-20 h-20 rounded-full border-[3px] animate-spin"
            style={{ borderColor: v('gold-dim'), borderTopColor: v('gold') }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <ShieldCheckIcon className="w-8 h-8" style={{ color: v('gold') }} />
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="meta-label animate-pulse" style={{ color: v('gold') }}>Initializing Security Grid</span>
          <span className="meta-label" style={{ color: v('text-muted') }}>Verifying SSL & Encryption...</span>
        </div>
      </div>
    );
  }

  /* Auth Error - redirect to login */
  if (isAuthError) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center">
        <div className="w-20 h-20 rounded-full flex items-center justify-center"
          style={{ backgroundColor: v('gold-glow'), border: `2px solid ${v('gold')}` }}>
          <ShieldCheckIcon className="w-8 h-8" style={{ color: v('gold') }} />
        </div>
        <div className="space-y-2">
          <h2 style={{ color: v('text-primary') }}>انتهت جلسة العمل</h2>
          <p className="text-xs font-bold uppercase tracking-widest max-w-xs mx-auto leading-relaxed"
            style={{ color: v('text-secondary') }}>
            يرجى إعادة تسجيل الدخول للمتابعة
          </p>
        </div>
        <Link to="/login">
          <button className="vercel-button-primary px-10 py-4 rounded-2xl">
            <span className="meta-label">تسجيل الدخول</span>
          </button>
        </Link>
      </div>
    );
  }

  /* Connection Error */
  if (isConnectionError || !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center">
        <div className="w-20 h-20 rounded-full flex items-center justify-center"
          style={{ backgroundColor: v('red-bg'), border: `2px solid ${v('red')}` }}>
          <WifiIcon className="w-8 h-8" style={{ color: v('red') }} />
        </div>
        <div className="space-y-2">
          <h2 style={{ color: v('text-primary') }}>تعذّر الاتصال بالخادم</h2>
          <p className="text-xs font-bold uppercase tracking-widest max-w-xs mx-auto leading-relaxed"
            style={{ color: v('text-secondary') }}>
            تأكد من تشغيل الـ backend على المنفذ 8003
          </p>
        </div>
        <button onClick={() => refetch()} className="vercel-button-primary px-10 py-4 rounded-2xl">
          <span className="meta-label">إعادة المحاولة</span>
        </button>
      </div>
    );
  }

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };
  const item: any = {
    hidden: { opacity: 0, y: 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } }
  };

  /* Chart colours that adapt to theme */
  const chartGold   = theme === 'dark' ? '#c5a05a' : '#9b7e3f';
  const chartBg     = theme === 'dark' ? '#111e1b' : '#fdfcf9';
  const chartBorder = theme === 'dark' ? 'rgba(197,160,90,0.18)' : 'rgba(155,126,63,0.15)';
  const PIE_COLORS = [chartGold, v('amber'), v('emerald')];

  return (
    <motion.div variants={container} initial="hidden" animate="show"
      className="max-w-[1400px] mx-auto space-y-10 pb-24 px-4" dir="rtl">

      {/* ── Page Header ── */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1 pt-2">
        <div className="space-y-4">
            <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border"
              style={{ backgroundColor: v('gold-glow'), borderColor: v('border') }}>
              <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: v('gold') }} />
              <span className="meta-label" style={{ color: v('gold') }}>نظام نشط</span>
            </div>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>
            مركز التحكم والسيطرة
          </h1>
          <p className="text-xs font-bold uppercase tracking-[0.15em] max-w-xl leading-relaxed"
            style={{ color: v('text-muted') }}>
            مراقبة شاملة لسوق الذهب في محافظة حماة — التحديثات اللحظية من كافة المفارز الأمنية
          </p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => refetch()} className="vercel-button-secondary h-11 px-5 flex items-center gap-2">
            <ArrowPathIcon className="w-4 h-4" />
            <span>مزامنة</span>
          </motion.button>
          <Link to="/reports/create">
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="vercel-button-primary h-11 px-8 flex items-center gap-2">
              <ShieldCheckIcon className="w-4 h-4" />
              <span>إصدار بلاغ فوري</span>
            </motion.button>
          </Link>
        </div>
      </header>

      {/* ── Stats Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard variants={item} title="إجمالي البلاغات"
          value={stats?.total_reports ?? 0}
          icon={<ShieldCheckIcon className="w-6 h-6" />}
          iconColor="gold"
          trend={`${stats?.today_reports ?? 0} اليوم`}
          description="إجمالي العمليات المسجلة" />
        <StatCard variants={item} title="تنبيهات أمنية"
          value={stats?.active_alerts ?? 0}
          icon={<BellAlertIcon className="w-6 h-6" />}
          iconColor="red"
          trend="نشطة"
          description="حالات تتطلب تدخلاً فورياً" />
        <StatCard variants={item} title="تحقيقات مفتوحة"
          value={stats?.investigations_count ?? 0}
          icon={<BriefcaseIcon className="w-6 h-6" />}
          iconColor="amber"
          trend="قيد المتابعة"
          description="ملفات قيد المتابعة الجنائية" />
        <StatCard variants={item} title="القائمة السوداء"
          value={stats?.blacklisted_count ?? 0}
          icon={<NoSymbolIcon className="w-6 h-6" />}
          iconColor="red"
          trend="محظورين"
          description="أشخاص محظورين من التداول" />
        <StatCard variants={item} title="إجمالي الأشخاص"
          value={stats?.total_persons ?? 0}
          icon={<FingerPrintIcon className="w-6 h-6" />}
          iconColor="gold"
          trend={`${stats?.high_risk_count ?? 0} عالي الخطورة`}
          description="إجمالي الأشخاص المسجلين في القاعدة" />
        <StatCard variants={item} title="محلات موثوقة"
          value={stats?.trusted_shops ?? 0}
          icon={<BuildingStorefrontIcon className="w-6 h-6" />}
          iconColor="amber"
          trend="نسبة ثقة عالية"
          description="محلات تتجاوز 80% في مؤشر الثقة" />
      </div>

      {/* ── Chart + System Health ── */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">

        {/* Activity Chart */}
        <motion.div variants={item} className="xl:col-span-2 vercel-card p-8 space-y-6 relative overflow-hidden group">
          <div className="absolute top-6 right-6 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none">
            <ChartBarIcon className="w-56 h-56 rotate-12" />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div>
              <h3 className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-3"
                style={{ color: v('text-primary') }}>
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: v('gold') }} />
                مخطط النشاط الجرمي والتداول
              </h3>
              <p className="meta-label mt-1" style={{ color: v('text-muted') }}>الإحصائيات الشهرية للبلاغات المسجلة</p>
            </div>
            <div className="flex items-center gap-5">
                <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: v('gold-dim') }} />
                <span className="meta-label" style={{ color: v('text-muted') }}>توقعات</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: v('gold') }} />
                <span className="meta-label" style={{ color: v('gold') }}>فعلي</span>
              </div>
            </div>
          </div>

           <div className="h-72 w-full relative z-10" style={{ width: '100%', minHeight: '288px' }}>
             {isMounted && (
               <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={288}>
                 <LineChart data={safeTrends}>
                   <CartesianGrid strokeDasharray="3 3" stroke={chartGold} strokeOpacity={0.08} />
                   <XAxis dataKey="month" stroke={chartGold} strokeOpacity={0.3} fontSize={10} fontWeight="bold"
                     tickLine={false} axisLine={false} dy={8}
                     tickFormatter={(v) => typeof v === 'string' && v.includes('-') ? v.split('-')[1] : v} />
                   <YAxis stroke={chartGold} strokeOpacity={0.3} fontSize={10} fontWeight="bold"
                     tickLine={false} axisLine={false} dx={-8} />
                   <Tooltip
                     cursor={{ stroke: chartGold, strokeWidth: 1, strokeDasharray: '4 4' }}
                     contentStyle={{ backgroundColor: chartBg, border: `1px solid ${chartBorder}`, borderRadius: '14px', fontSize: '11px', boxShadow: '0 16px 40px rgba(0,0,0,0.25)', backdropFilter: 'blur(16px)' }}
                     itemStyle={{ color: chartGold, fontWeight: '900', textTransform: 'uppercase' }}
                     labelStyle={{ color: chartGold, opacity: 0.6, marginBottom: '6px' }}
                   />
                   <Line type="monotone" dataKey="count" stroke={chartGold} strokeWidth={2.5}
                     dot={{ r: 4, fill: chartGold, strokeWidth: 0 }}
                     activeDot={{ r: 6, fill: chartGold, stroke: chartBg, strokeWidth: 2 }}
                     animationDuration={2000} />
                 </LineChart>
               </ResponsiveContainer>
             )}
           </div>
        </motion.div>

        {/* Donut Chart - Status Distribution */}
        <motion.div variants={item} className="vercel-card p-8 space-y-6">
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-3"
              style={{ color: v('text-primary') }}>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: v('gold') }} />
              توزع حالات البلاغات
            </h3>
            <p className="meta-label mt-1" style={{ color: v('text-muted') }}>حالة البلاغات المسجلة في السجل</p>
          </div>
          <div className="h-56 w-full relative z-10" style={{ width: '100%', minHeight: '224px' }}>
             {isMounted && safeStatusDistribution.length > 0 && (
               <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={224}>
                 <PieChart>
                   <Pie
                     data={safeStatusDistribution}
                     innerRadius={60}
                     outerRadius={80}
                     paddingAngle={5}
                     dataKey="value"
                     stroke="none"
                   >
                     {safeStatusDistribution.map((entry: any, index: number) => (
                       <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                     ))}
                   </Pie>
                   <Tooltip 
                     contentStyle={{ backgroundColor: chartBg, border: `1px solid ${chartBorder}`, borderRadius: '14px', fontSize: '11px', boxShadow: '0 16px 40px rgba(0,0,0,0.25)', backdropFilter: 'blur(16px)' }}
                     itemStyle={{ color: chartGold, fontWeight: '900' }}
                   />
                 </PieChart>
               </ResponsiveContainer>
             )}
           </div>
           <div className="flex flex-wrap items-center justify-center gap-3 pt-4 border-t" style={{ borderColor: v('border') }}>
             {safeStatusDistribution.map((entry: any, index: number) => (
               <div key={entry.name} className="flex items-center gap-1.5">
                 <div className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />
                 <span className="text-[10px] font-bold" style={{ color: v('text-secondary') }}>{entry.name}</span>
               </div>
             ))}
           </div>
        </motion.div>

        {/* System Health */}
        <motion.div variants={item} className="vercel-card p-8 flex flex-col justify-between gap-8">
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.2em] flex items-center gap-3"
              style={{ color: v('text-primary') }}>
              <CpuChipIcon className="w-5 h-5" style={{ color: v('gold') }} />
              حالة المنظومة
            </h3>
            <p className="meta-label mt-1" style={{ color: v('text-muted') }}>تزامن السيرفرات والشبكة الأمنية</p>
          </div>

          <div className="space-y-5">
            {([] as any[]).map(({ icon, label, sub, status, ok }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center border"
                    style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), color: v('gold') }}>
                    {icon}
                  </div>
                  <div>
                    <div className="meta-label"
                      style={{ color: v('text-primary') }}>{label}</div>
                    <div className="meta-label mt-0.5"
                      style={{ color: v('text-muted') }}>{sub}</div>
                  </div>
                </div>
                <span className="meta-label"
                  style={{ color: ok ? v('emerald') : v('red') }}>{status}</span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t" style={{ borderColor: v('border') }}>
            <div className="flex justify-between mb-3">
                <span className="meta-label" style={{ color: v('text-muted') }}>سعة التخزين</span>
                <span className="meta-label" style={{ color: v('gold') }}>لا توجد بيانات حقيقية</span>
            </div>
            <div className="h-1.5 w-full rounded-full overflow-hidden border"
              style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
              <motion.div initial={{ width: 0 }} animate={{ width: '0%' }}
                transition={{ duration: 2, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: `linear-gradient(to left, ${v('gold-bright')}, ${v('gold')})` }} />
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Alerts + Quick Actions ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Recent Alerts */}
        <motion.div variants={item} className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between px-1">
            <div>
              <h2 className="text-xl font-black tracking-tight" style={{ color: v('text-primary') }}>
                أحدث التنبيهات الأمنية
              </h2>
              <p className="meta-label mt-1" style={{ color: v('text-muted') }}>
                تحليل البيانات الفوري للمخاطر
              </p>
            </div>
            <Link to="/alerts">
              <button className="vercel-button-secondary h-9 px-4 flex items-center gap-2">
                <span className="meta-label">الأرشيف</span>
                <ChevronRightIcon className="w-4 h-4 rotate-180" />
              </button>
            </Link>
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {recentAlerts?.slice(0, 5).map((alert: any, idx: number) => (
                <motion.div key={alert.id}
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.09 }}>
                  <AlertItem
                    title={alert.title} description={alert.description}
                    time={alert.created_at ? new Date(alert.created_at).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' }) : ''}
                    severity={alert.severity} shopName={alert.triggered_by_report?.shop?.name} />
                </motion.div>
              ))}
            </AnimatePresence>
            {recentAlerts?.length === 0 && (
              <div className="vercel-card p-8 md:p-16 text-center border-dashed" style={{ borderColor: v('border') }}>
                <ShieldCheckIcon className="w-14 h-14 mx-auto mb-4" style={{ color: v('border-strong') }} />
                <div className="meta-label" style={{ color: v('text-muted') }}>
                  لا توجد تهديدات نشطة
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div variants={item} className="space-y-6">
          <div className="px-1">
            <h2 className="text-xl font-black tracking-tight" style={{ color: v('text-primary') }}>الوصول السريع</h2>
            <p className="meta-label mt-1" style={{ color: v('text-muted') }}>
              بوابات الدخول للأنظمة الفرعية
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { to: '/reports/create', title: 'إصدار بلاغ أمني',       subtitle: 'تسجيل تداول جديد',    icon: <ShieldCheckIcon className="w-5 h-5" />,         accent: 'gold' },
              { to: '/blacklist',      title: 'قائمة الحظر',            subtitle: 'إدارة الممنوعين',      icon: <NoSymbolIcon className="w-5 h-5" />,            accent: 'red'  },
              { to: '/persons',        title: 'قاعدة الأشخاص',          subtitle: 'السجلات الجنائية',      icon: <UserGroupIcon className="w-5 h-5" />,           accent: 'dim'  },
              { to: '/shops',          title: 'مدير المنشآت',            subtitle: 'تراخيص الصاغة',        icon: <BuildingStorefrontIcon className="w-5 h-5" />,  accent: 'dim'  },
              { to: '/logs',           title: 'سجلات النظام',            subtitle: 'التدقيق الأمني',        icon: <ClipboardDocumentListIcon className="w-5 h-5" />, accent: 'dim' },
            ].map(action => (
              <motion.div key={action.to} whileHover={{ x: -6 }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}>
                <QuickActionLink {...action} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── High Risk Persons ── */}
      <motion.div variants={item} className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="text-xl font-black tracking-tight flex items-center gap-3"
              style={{ color: v('text-primary') }}>
              <ExclamationTriangleIcon className="w-6 h-6" style={{ color: v('red') }} />
              الأشخاص الأكثر خطورة
            </h2>
            <p className="meta-label mt-1" style={{ color: v('text-muted') }}>
              أخطر ١٠ أشخاص وفقاً لمؤشرات المخاطر والتقارير المسجلة
            </p>
          </div>
          <Link to="/persons">
            <button className="vercel-button-secondary h-9 px-4 flex items-center gap-2">
              <span className="meta-label">عرض الكل</span>
              <ChevronRightIcon className="w-4 h-4 rotate-180" />
            </button>
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <AnimatePresence mode="popLayout">
            {highRiskPersons?.length > 0 ? (
              highRiskPersons.slice(0, 5).map((person: any, idx: number) => (
                <motion.div key={person.id}
                  initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.07 }}
                  className="vercel-card p-5 space-y-4 group relative overflow-hidden"
                >
                  <div className="absolute -top-6 -left-6 opacity-[0.04] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                    <ExclamationTriangleIcon className="w-32 h-32" />
                  </div>
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: v('red-bg'), color: v('red') }}>
                        <FingerPrintIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-black text-sm tracking-tight" style={{ color: v('text-primary') }}>
                          {person.full_name}
                        </div>
                        <div className="meta-label mt-0.5" style={{ color: v('text-muted') }}>
                          {person.national_id || person.passport_number || '—'}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 relative z-10">
                    <div className="p-3 rounded-xl" style={{ backgroundColor: v('red-bg') }}>
                      <div className="text-lg font-black" style={{ color: v('red') }}>{person.total_reports ?? 0}</div>
                      <div className="meta-label mt-0.5" style={{ color: v('red') }}>بلاغات</div>
                    </div>
                    <div className="p-3 rounded-xl" style={{ backgroundColor: v('gold-glow') }}>
                      <div className="text-lg font-black" style={{ color: v('gold') }}>{person.total_alerts ?? 0}</div>
                      <div className="meta-label mt-0.5" style={{ color: v('gold') }}>تنبيهات</div>
                    </div>
                  </div>
                  <Link to={`/persons/${person.id}`} className="block relative z-10">
                    <button className="vercel-button-secondary w-full h-10 rounded-xl text-xs font-bold flex items-center justify-center gap-2">
                      <EyeIcon className="w-4 h-4" />
                      عرض الملف الأمني
                    </button>
                  </Link>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full vercel-card p-12 text-center border-dashed" style={{ borderColor: v('border') }}>
                <ShieldCheckIcon className="w-12 h-12 mx-auto mb-3" style={{ color: v('emerald') }} />
                <div className="meta-label" style={{ color: v('text-muted') }}>
                  لا توجد حالات عالية الخطورة حالياً
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ─── Sub-components ─────────────────────────────────────────── */

const StatCard = ({ title, value, icon, iconColor, trend, description, variants }: any) => {
  const iconStyles: Record<string, { bg: string; color: string }> = {
    gold:  { bg: 'var(--gold-glow)',  color: 'var(--gold)'    },
    red:   { bg: 'var(--red-bg)',     color: 'var(--red)'     },
    amber: { bg: 'var(--amber-bg)',   color: 'var(--amber)'   },
  };
  const ic = iconStyles[iconColor] ?? iconStyles.gold;
  const trendStyle = iconColor === 'red'
    ? { backgroundColor: 'var(--red-bg)',   color: 'var(--red)'   }
    : { backgroundColor: 'var(--gold-glow)', color: 'var(--gold)'  };

  return (
    <motion.div variants={variants} className="vercel-card p-5 md:p-8 group relative overflow-hidden">
      <div className="absolute -top-6 -right-6 opacity-[0.02] group-hover:opacity-[0.04] transition-opacity duration-500 pointer-events-none">
        {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-24 h-24 md:w-32 h-32' })}
      </div>
      <div className="flex items-center justify-between mb-5 md:mb-7 relative z-10">
        <div className="p-3 md:p-3.5 rounded-2xl border transition-all duration-500 group-hover:scale-105"
          style={{ backgroundColor: ic.bg, borderColor: 'var(--border)', color: ic.color }}>
          {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-5 h-5 md:w-6 md:h-6' })}
        </div>
        {trend && (
          <span className="px-2.5 py-1 md:px-3 md:py-1.5 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-[0.1em]"
            style={trendStyle}>
            {trend}
          </span>
        )}
      </div>
      <div className="space-y-1 md:space-y-1.5 relative z-10">
        <div className="text-2xl md:text-4xl lg:text-5xl font-black tracking-tighter" style={{ color: 'var(--text-primary)' }}>{value}</div>
        <div className="text-xs md:text-sm font-black tracking-tight" style={{ color: 'var(--gold)' }}>{title}</div>
        <p className="text-[10px] md:text-xs font-bold leading-relaxed mt-1 md:mt-2" style={{ color: 'var(--text-muted)' }}>{description}</p>
      </div>
    </motion.div>
  );
};

const AlertItem = ({ title, description, time, severity, shopName }: any) => (
  <div className={`vercel-card p-6 flex items-start gap-5 group cursor-pointer transition-all duration-400 
    ${severity === 'critical' ? 'border-r-[3px]' : ''}`}
    style={severity === 'critical' ? { borderRightColor: 'var(--red)' } : {}}>
    <div className="p-3 rounded-xl shrink-0 transition-all duration-400"
      style={severity === 'critical'
        ? { backgroundColor: 'var(--red-bg)',   color: 'var(--red)'  }
        : { backgroundColor: 'var(--gold-glow)', color: 'var(--gold)' }}>
      <BellAlertIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
    </div>
    <div className="flex-1 space-y-2 min-w-0">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-black text-sm tracking-tight truncate transition-colors"
          style={{ color: 'var(--text-primary)' }}>{title}</h4>
        <div className="flex items-center gap-2 shrink-0">
              <span className="meta-label" style={{ color: 'var(--text-muted)' }}>{time}</span>
          {severity === 'critical' && (
            <span className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: 'var(--red)' }} />
          )}
        </div>
      </div>
      <p className="text-xs leading-relaxed font-medium" style={{ color: 'var(--text-secondary)' }}>{description}</p>
      <div className="flex items-center gap-5 pt-1">
        {shopName && (
          <div className="flex items-center gap-1.5">
            <span className="meta-label" style={{ color: 'var(--text-muted)' }}>
              <BuildingStorefrontIcon className="w-3 h-3 inline-block align-middle mr-1" />{shopName}
            </span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <span className="meta-label" style={{ color: 'var(--text-muted)' }}>
            <ShieldCheckIcon className="w-3 h-3 inline-block align-middle mr-1" />مؤمن RSA
          </span>
        </div>
      </div>
    </div>
  </div>
);

const QuickActionLink = ({ to, title, subtitle, icon, accent }: any) => (
  <Link to={to} className="block group">
    <div className="vercel-card p-3 md:p-4 flex items-center gap-2 md:gap-4 transition-all duration-300 text-right">
      <div className="p-2 md:p-3 rounded-xl border shrink-0 transition-all duration-300 group-hover:scale-110"
        style={{
          backgroundColor: accent === 'gold' ? 'var(--gold-glow)' : accent === 'red' ? 'var(--red-bg)' : 'var(--bg-card)',
          borderColor: 'var(--border)',
          color: accent === 'gold' ? 'var(--gold)' : accent === 'red' ? 'var(--red)' : 'var(--text-secondary)',
        }}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-black text-xs md:text-sm tracking-tight transition-colors group-hover:text-[var(--gold)] truncate"
          style={{ color: 'var(--text-primary)' }}>{title}</div>
        <div className="meta-label mt-0.5 hidden md:block" style={{ color: 'var(--text-muted)' }}>{subtitle}</div>
      </div>
      <ChevronRightIcon className="w-3.5 h-3.5 md:w-4 md:h-4 shrink-0 rotate-180 transition-all group-hover:-translate-x-1 hidden sm:block"
        style={{ color: 'var(--border-strong)' }} />
    </div>
  </Link>
);

export default Dashboard;
