import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import { QRCodeSVG } from 'qrcode.react';
import { motion, AnimatePresence } from 'framer-motion';
import { exportReport } from '../utils/exportReport';
import ReportAdvancedStats from '../components/ReportAdvancedStats';
import { 
  ShieldCheckIcon, 
  UserIcon, 
  BuildingStorefrontIcon, 
  CalendarIcon,
  ClockIcon,
  DocumentTextIcon,
  PrinterIcon,
  BriefcaseIcon,
  ExclamationCircleIcon,
  ChevronLeftIcon,
  HashtagIcon,
  ScaleIcon,
  BeakerIcon,
  IdentificationIcon,
  ArrowDownTrayIcon,
  EllipsisVerticalIcon,
  ShareIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

type GoldItem = {
  type?: string;
  weight?: string | number;
  karat?: string | number;
  serial_number?: string;
  description?: string;
  image_path?: string | null;
};

type Report = {
  id: string | number;
  report_number?: string;
  created_at: string;
  status?: string;
  risk_level?: string;
  shop?: { id?: string | number; name?: string };
  details?: string;
  person?: { id?: string | number; full_name?: string; national_id?: string };
  gold_items?: GoldItem[];
  goldItems?: GoldItem[];
  suspicion_reasons?: string[];
};

const statusLabels: Record<string, string> = {
  pending: 'قيد المراجعة',
  confirmed: 'مؤكد',
  rejected: 'مرفوض'
};

const riskLabels: Record<string, string> = {
  low: 'منخفض',
  medium: 'متوسط',
  high: 'عالي'
};

const storageUrl = (path?: string | null) => {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  return `/storage/${path.replace(/^\/?storage\//, '').replace(/^\/+/, '')}`;
};

const ReportDetails: React.FC = () => {
  usePageTitle('reports');
  const { id } = useParams();
  const navigate = useNavigate();
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { data: report, isLoading, isError, refetch } = useQuery<Report | null>({
    queryKey: ['report', id],
    queryFn: async () => {
      if (!id) return null;
      const res = await api.get(`/api/reports/${id}`);
      return res.data as Report;
    },
    enabled: Boolean(id),
    retry: false,
    staleTime: 1000 * 60 * 2,
  });

  const handleInvestigate = () => {
    if (!report) return;

    const title = `تحقيق في بلاغ رقم #${report.report_number || report.id} - ${report.person?.full_name || 'غير معروف'}`;
    const description = `تحقيق جنائي ناتج عن بلاغ مشبوه من محل ${report.shop?.name || 'غير معروف'}. الأسباب: ${report.suspicion_reasons?.join('؛ ') || 'غير محددة'}. ${report.details || ''}`;

    navigate('/investigations/create', {
      state: {
        title,
        description,
        reportIds: [report.id],
        personIds: report.person?.id ? [report.person.id] : []
      }
    });
  };

  const handleExport = async (format: 'pdf' | 'json' | 'csv') => {
    if (!report) return;

    try {
      setIsExporting(true);
      const filename = `بلاغ-${report.report_number || report.id}`;
      await exportReport(String(report.id), report, {
        format,
        filename,
        includeQR: true,
        includeGoldItems: true
      });
      setShowExportMenu(false);
    } catch (error) {
      console.error('فشل التصدير:', error);
      alert('حدث خطأ أثناء التصدير. حاول مجددا.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    const reportUrl = `${window.location.origin}/reports/${report?.id}`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: `بلاغ أمني #${report?.report_number || report?.id}`,
          text: `تفاصيل البلاغ الأمني: ${report?.details || 'بدون تفاصيل'}`,
          url: reportUrl
        });
      } catch (error) {
        console.log('تم إلغاء المشاركة');
      }
    } else {
      navigator.clipboard.writeText(reportUrl);
      alert('تم نسخ رابط البلاغ إلى الحافظة');
    }
  };

  if (isLoading) return (
    <div className="max-w-[1400px] mx-auto space-y-12 animate-pulse px-4">
      <div style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="h-64 rounded-[3rem] border" />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="lg:col-span-2 h-[600px] rounded-[3rem] border" />
        <div style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="h-[600px] rounded-[3rem] border" />
      </div>
    </div>
  );

  if (isError) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center">
      <div style={{ backgroundColor: v('red-bg'), borderColor: v('red-bg'), color: v('red') }} className="p-4 md:p-8 rounded-full border">
        <ExclamationCircleIcon className="w-10 h-10 md:w-12 md:h-12" />
      </div>
      <div className="space-y-2">
        <h2 style={{ color: v('text-primary') }} className="text-xl md:text-2xl font-black tracking-tighter">حدث خطأ عند تحميل البلاغ</h2>
        <p style={{ color: v('text-secondary') }} className="font-medium max-w-xs mx-auto">يبدو أن هناك مشكلة في الاتصال أو في الخادم. حاول إعادة المحاولة أو راجع الشبكة.</p>
      </div>
      <div className="flex flex-wrap justify-center gap-4">
        <button onClick={() => refetch()} className="vercel-button-primary py-3 px-6 md:py-4 md:px-10">إعادة المحاولة</button>
        <button onClick={() => navigate(-1)} className="vercel-button-ghost py-3 px-6 md:py-4 md:px-10">العودة للأرشيف</button>
      </div>
    </div>
  );

  if (!report) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6 text-center">
       <div style={{ backgroundColor: v('red-bg'), borderColor: v('red-bg'), color: v('red') }} className="p-4 md:p-8 rounded-full border">
         <ExclamationCircleIcon className="w-10 h-10 md:w-12 md:h-12" />
       </div>
       <div className="space-y-2">
          <h2 style={{ color: v('text-primary') }} className="text-xl md:text-2xl font-black tracking-tighter">البلاغ غير موجود</h2>
          <p style={{ color: v('text-secondary') }} className="font-medium max-w-xs mx-auto">لم يتم العثور على ملف البلاغ المطلوب في السجل الجنائي المركزي.</p>
       </div>
       <button onClick={() => navigate(-1)} className="vercel-button-ghost py-3 px-6 md:py-4 md:px-10">العودة للأرشيف</button>
    </div>
  );

  const statusText = statusLabels[report.status || 'pending'] || report.status || 'غير معروف';
  const riskText = riskLabels[report.risk_level || 'medium'] || report.risk_level || 'غير معروف';

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      {/* Official Print Header */}
      <div className="hidden print:flex flex-col items-center text-center space-y-6 border-b-[6px] border-[#002623] pb-12 mb-12">
        <div className="w-full flex justify-between items-start">
           <div className="text-right space-y-1">
              <div className="text-lg font-black">الجمهورية العربية السورية</div>
              <div className="text-md font-bold">وزارة الداخلية</div>
              <div className="text-md font-bold">إدارة الأمن الجنائي</div>
           </div>
           <div className="w-24 h-24 bg-[#002623] rounded-full flex items-center justify-center">
              <ShieldCheckIcon className="w-16 h-16 text-white" />
           </div>
           <div className="text-left space-y-1">
              <div className="text-md font-bold text-zinc-500">الرقم المرجعي: {report.report_number || report.id}</div>
              <div className="text-md font-bold text-zinc-500">التاريخ: {new Date(report.created_at).toLocaleDateString('ar-SY')}</div>
           </div>
        </div>
        <div className="text-3xl font-black bg-[#002623] text-white px-12 py-4 mt-8 rounded-xl uppercase tracking-tighter shadow-2xl">محضر بلاغ جنائي مركزي</div>
      </div>

      <header className="flex flex-col md:flex-row md:items-start justify-between gap-4 md:gap-8 print:hidden">
        <div className="space-y-4 flex-1 order-2 md:order-1">
          <button 
            onClick={() => navigate(-1)}
            className="vercel-button-ghost px-6 py-2.5 rounded-xl text-sm font-black flex items-center gap-3 uppercase tracking-[0.2em] group mb-6 hover:bg-[var(--gold-glow)]"
          >
            <ChevronLeftIcon className="w-4 h-4 rotate-180 group-hover:translate-x-2 transition-transform" />
            العودة للأرشيف الجنائي
          </button>
          
          <div className="flex items-center gap-3 mb-6">
            <div style={{ backgroundColor: v('red') }} className="w-3 h-3 rounded-full animate-pulse" />
            <span style={{ color: v('red') }} className="meta-label">Operational Security Level: HIGH</span>
          </div>
          <h1 style={{ color: v('text-primary') }} className="panel-title text-2xl md:text-3xl lg:text-4xl mb-4">تفاصيل العملية الأمنية الرقمية</h1>
          <p style={{ color: v('text-muted') }} className="text-xs font-bold uppercase tracking-[0.2em] max-w-2xl leading-relaxed">
            محضر توثيقي مركزي للعملية الجنائية رقم <span style={{ color: v('gold') }} className="font-mono font-black">#{report.report_number || report.id}</span> · الصادر عن وحدة الرقابة الميدانية
          </p>
        </div>
        
        <div className="flex flex-col md:flex-row items-stretch gap-4 order-1 md:order-2">
          <div className="relative group">
            <button 
              onClick={() => setShowExportMenu(!showExportMenu)}
              style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('gold') }}
              className="vercel-button-secondary flex items-center justify-center gap-3 px-4 py-3 md:px-8 md:py-4 rounded-2xl shadow-xl min-w-fit"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
              <span>تصدير</span>
            </button>
            
            {/* Export Menu */}
            {showExportMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-lg') }}
                className="absolute top-full right-0 mt-2 border rounded-2xl overflow-hidden z-50 min-w-[180px]"
              >
                <button
                  onClick={() => handleExport('pdf')}
                  disabled={isExporting}
                  style={{ color: v('text-primary'), borderBottomColor: v('border') }}
                  className="w-full px-4 py-3 text-right hover:bg-[var(--bg-sidebar)] transition-colors border-b disabled:opacity-50 flex items-center gap-2"
                >
                  <DocumentTextIcon className="w-4 h-4" />
                  {isExporting ? 'جاري التصدير...' : 'PDF'}
                </button>
                <button
                  onClick={() => handleExport('json')}
                  disabled={isExporting}
                  style={{ color: v('text-primary'), borderBottomColor: v('border') }}
                  className="w-full px-4 py-3 text-right hover:bg-[var(--bg-sidebar)] transition-colors border-b disabled:opacity-50 flex items-center gap-2"
                >
                  <DocumentTextIcon className="w-4 h-4" />
                  JSON
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  disabled={isExporting}
                  style={{ color: v('text-primary') }}
                  className="w-full px-4 py-3 text-right hover:bg-[var(--bg-sidebar)] transition-colors disabled:opacity-50 flex items-center gap-2"
                >
                  <DocumentTextIcon className="w-4 h-4" />
                  CSV
                </button>
              </motion.div>
            )}
          </div>

          <button 
            onClick={() => window.print()}
            style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('gold') }}
            className="vercel-button-secondary flex items-center justify-center gap-3 px-4 py-3 md:px-8 md:py-4 rounded-2xl shadow-xl min-w-fit"
          >
            <PrinterIcon className="w-5 h-5" />
            <span>طباعة</span>
          </button>

          <button 
            onClick={handleShare}
            style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('gold') }}
            className="vercel-button-secondary flex items-center justify-center gap-3 px-4 py-3 md:px-8 md:py-4 rounded-2xl shadow-xl min-w-fit"
          >
            <ShareIcon className="w-5 h-5" />
            <span>مشاركة</span>
          </button>

          <button 
            onClick={handleInvestigate}
            className="vercel-button-primary flex items-center justify-center gap-3 px-6 py-3 md:px-10 md:py-4 rounded-2xl shadow-xl group min-w-fit"
          >
            <BriefcaseIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span className="meta-label">تحقيق</span>
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4 md:gap-8">
        {/* Sidebar */}
        <div className="space-y-8">
          {/* QR Audit Traceability */}
          <section style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-lg') }} className="border p-4 md:p-8 rounded-3xl text-center space-y-8 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-[var(--gold-glow)] to-transparent pointer-events-none" />
            <div className="relative z-10">
              <h3 style={{ color: v('gold') }} className="panel-subtitle">Audit Trail</h3>
              <p style={{ color: v('text-secondary') }} className="meta-label">بصمة التتبع الرقمية</p>
            </div>
            
            <div className="relative inline-block group/qr">
              <div style={{ backgroundColor: v('gold-glow') }} className="absolute -inset-4 rounded-2xl blur-2xl group-hover/qr:bg-[#b8a57b]/30 transition-all duration-700" />
              <div className="bg-white p-5 rounded-2xl relative z-10 shadow-2xl transition-transform duration-700 group-hover/qr:scale-110 group-hover/qr:rotate-2">
                <QRCodeSVG 
                  value={`https://gold.dion.sy/report/${report.id}`} 
                  size={160}
                  level="H"
                  includeMargin={false}
                />
              </div>
            </div>
            
              <div className="pt-4 space-y-3 border-t border-[var(--border-color)]">
              <div style={{ color: v('text-secondary') }} className="flex items-center justify-center gap-2 font-mono meta-label">
                <HashtagIcon className="w-3 h-3" />
                {report.id}
              </div>
              <div style={{ backgroundColor: v('gold-glow') }} className="h-0.5 w-16 mx-auto rounded-full" />
            </div>
          </section>

          {/* Linked Entity */}
          <section className="space-y-4">
            <h3 style={{ color: v('gold') }} className="opacity-40 panel-subtitle flex items-center gap-3">
              <UserIcon className="w-4 h-4" />
              Entity Profile
            </h3>
            {report.person?.id ? (
              <Link to={`/persons/${report.person.id}`} className="block group">
                <div style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }} className="border p-4 md:p-8 rounded-2xl hover:border-brand-gold/40 transition-all relative overflow-hidden">
                  <div style={{ backgroundColor: v('gold-glow') }} className="absolute top-0 left-0 w-1.5 h-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative z-10 flex flex-col items-center text-center gap-4">
                    <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('gold') }} className="w-16 h-16 rounded-2xl border flex items-center justify-center opacity-40 group-hover:opacity-100 transition-all shadow-lg group-hover:scale-110 group-hover:rotate-3">
                      <UserIcon className="w-8 h-8" />
                    </div>
                      <div className="space-y-2 w-full">
                      <div style={{ color: v('text-primary') }} className="text-base font-black group-hover:text-brand-gold transition-colors tracking-tight">{report.person.full_name}</div>
                      <div style={{ color: v('text-secondary') }} className="flex items-center justify-center gap-2">
                        <IdentificationIcon style={{ color: v('gold') }} className="w-3.5 h-3.5 opacity-40" />
                        <span className="meta-label font-mono">{report.person.national_id}</span>
                      </div>
                    </div>
                  </div>
                  <div style={{ borderTopColor: v('border') }} className="mt-6 pt-4 border-t flex items-center justify-center text-brand-gold opacity-40 group-hover:opacity-100 transition-all">
                    <span className="panel-subtitle">View Profile →</span>
                  </div>
                </div>
              </Link>
            ) : (
              <div style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }} className="border p-4 md:p-8 rounded-2xl text-center">
                <div style={{ color: v('text-primary') }} className="text-base font-black tracking-tight">شخص غير متوفر</div>
                <p style={{ color: v('text-secondary') }} className="meta-label mt-3">لا يوجد رابط ملف شخصي لهذا المشتبه به.</p>
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h3 style={{ color: v('gold') }} className="opacity-40 panel-subtitle flex items-center gap-3">
              <BuildingStorefrontIcon className="w-4 h-4" />
              Shop Details
            </h3>
            {report.shop?.id ? (
              <Link to={`/shops/${report.shop.id}`} className="block group">
                <div style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }} className="border p-4 md:p-8 rounded-2xl hover:border-brand-gold/40 transition-all relative overflow-hidden">
                  <div style={{ backgroundColor: v('gold-glow') }} className="absolute top-0 left-0 w-1.5 h-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="relative z-10 flex flex-col text-center gap-4">
                    <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('gold') }} className="w-16 h-16 rounded-2xl border flex items-center justify-center opacity-40 group-hover:opacity-100 transition-all shadow-lg">
                      <BuildingStorefrontIcon className="w-8 h-8" />
                    </div>
                      <div className="space-y-2">
                      <div style={{ color: v('text-primary') }} className="text-base font-black group-hover:text-brand-gold transition-colors tracking-tight">{report.shop.name}</div>
                      <div style={{ color: v('text-secondary') }} className="meta-label">جهة البلاغ المبلغ عنها</div>
                    </div>
                  </div>
                  <div style={{ borderTopColor: v('border') }} className="mt-6 pt-4 border-t flex items-center justify-center text-brand-gold opacity-40 group-hover:opacity-100 transition-all">
                    <span className="panel-subtitle">Visit Shop →</span>
                  </div>
                </div>
              </Link>
            ) : (
              <div style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }} className="border p-4 md:p-8 rounded-2xl text-center">
                <div style={{ color: v('text-primary') }} className="text-base font-black tracking-tight">المحل غير متوفر</div>
                <p style={{ color: v('text-secondary') }} className="meta-label mt-3">لا يوجد ملف محل مرتبط بهذا البلاغ.</p>
              </div>
            )}
          </section>
        </div>

        <div className="space-y-10">
          {/* Summary Card */}
          <section style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }} className="border p-4 md:p-8 rounded-3xl backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--gold-glow)] via-transparent to-transparent pointer-events-none" />
            
              <div className="relative z-10 space-y-8">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-[var(--border-color)]">
                <div className="flex items-center gap-5">
                  <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border-strong'), color: v('gold') }} className="w-16 h-16 rounded-2xl border flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
                    <DocumentTextIcon className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 style={{ color: v('text-primary') }} className="panel-title">خلاصة الحالة الأمنية</h3>
                    <p style={{ color: v('gold') }} className="panel-subtitle">Intellectual Summary Index</p>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <div 
                    style={{ 
                      backgroundColor: report.status === 'confirmed' ? v('red-bg') : v('gold-glow'), 
                      color: report.status === 'confirmed' ? v('red') : v('gold'), 
                      borderColor: report.status === 'confirmed' ? v('red-bg') : v('border') 
                    }} 
                    className="px-6 py-3 rounded-2xl meta-label uppercase tracking-[0.2em] border-2 shadow-xl whitespace-nowrap"
                  >
                    {statusText}
                  </div>
                  <div className="flex items-center gap-2 meta-label text-[var(--text-secondary)]">
                    <ShieldCheckIcon className="w-4 h-4 opacity-60" />
                    حالة بلاغ
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[
                  { label: 'تاريخ البلاغ', value: new Date(report.created_at).toLocaleDateString('ar-SY'), icon: CalendarIcon },
                  { label: 'الوقت', value: new Date(report.created_at).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' }), icon: ClockIcon },
                  { label: 'مستوى التهديد', value: riskText, icon: ExclamationCircleIcon },
                  { label: 'المصدر', value: report.shop?.name?.substring(0, 25), icon: BuildingStorefrontIcon }
                ].map((stat, i) => (
                  <div key={i} style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }} className="border p-4 rounded-3xl space-y-2">
                    <div className="flex items-center gap-2">
                      <stat.icon style={{ color: v('gold') }} className="w-4 h-4 opacity-50" />
                      <span style={{ color: v('text-muted') }} className="meta-label">{stat.label}</span>
                    </div>
                    <div style={{ color: stat.label === 'مستوى التهديد' ? v('red') : v('text-primary') }} className="text-sm font-black uppercase tracking-wide">{stat.value}</div>
                  </div>
                ))}
              </div>

              <div className="pt-6 space-y-4 border-t border-[var(--border-color)]">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div style={{ color: v('text-secondary') }} className="meta-label">الوصف والتفاصيل الجنائية</div>
                  <div style={{ color: v('gold') }} className="panel-subtitle">تقرير حديث</div>
                </div>
                <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('text-secondary') }} className="p-4 md:p-8 rounded-3xl border text-sm font-medium leading-relaxed shadow-inner">
                  <p className="print:text-black">{report.details || 'لا توجد تفاصيل إضافية مسجلة في هذا المحضر الاستخباراتي.'}</p>
                </div>
              </div>
            </div>
          </section>

           <section style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="border p-4 md:p-8 rounded-3xl shadow-sm">
            <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
              <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }} className="border rounded-3xl p-6 space-y-5">
                <div className="flex items-center gap-3">
                   <div style={{ backgroundColor: v('gold-glow'), color: v('amber') }} className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg">
                     <UserIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <p style={{ color: v('text-secondary') }} className="meta-label">المشتبه به</p>
                    <h4 style={{ color: v('text-primary') }} className="text-lg font-black tracking-tight">{report.person?.full_name || 'غير معروف'}</h4>
                  </div>
                </div>
                <div className="space-y-3 text-sm text-[var(--text-secondary)]">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-black uppercase tracking-[0.2em]">رقم الهوية</span>
                    <span>{report.person?.national_id || 'غير مسجل'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-black uppercase tracking-[0.2em]">رقم البلاغ</span>
                    <span>{report.report_number || report.id}</span>
                  </div>
                </div>
              </div>

              <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }} className="border rounded-3xl p-6 space-y-5">
                <div className="flex items-center gap-3">
                   <div style={{ backgroundColor: v('gold-glow'), color: v('amber') }} className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg">
                     <BuildingStorefrontIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <p style={{ color: v('text-secondary') }} className="meta-label">المكان</p>
                    <h4 style={{ color: v('text-primary') }} className="text-lg font-black tracking-tight">{report.shop?.name || 'غير محدد'}</h4>
                  </div>
                </div>
                <div style={{ color: v('text-secondary') }} className="text-sm leading-relaxed">هذا الملف مرتبط بالمحل المبلغ عن عملية مشبوهة. استخدم الرابط في القائمة الجانبية للوصول إلى تفاصيل المحل عند توفره.</div>
                <div className="inline-flex flex-wrap gap-2">
                  <span className="px-3 py-2 rounded-2xl border meta-label" style={{ borderColor: v('border'), color: v('text-secondary'), backgroundColor: v('bg-card') }}>المستوى: {riskText}</span>
                  <span className="px-3 py-2 rounded-2xl border meta-label" style={{ borderColor: v('border'), color: v('text-secondary'), backgroundColor: v('bg-card') }}>الحالة: {statusText}</span>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
                <div className="flex items-center justify-between gap-3">
                <div>
                  <p style={{ color: v('gold') }} className="meta-label">أسباب الاشتباه</p>
                  <h3 style={{ color: v('text-primary') }} className="text-xl font-black tracking-tight">الفرضيات الجنائية الأساسية</h3>
                </div>
                <span style={{ color: v('text-secondary') }} className="meta-label">تفاصيل الاستخبارات</span>
              </div>
              {report.suspicion_reasons && report.suspicion_reasons.length ? (
                <div className="flex flex-wrap gap-2">
                  {report.suspicion_reasons.map((reason, index) => (
                    <span key={index} style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('text-secondary') }} className="px-4 py-2 rounded-full border meta-label">{reason}</span>
                  ))}
                </div>
              ) : (
                <p style={{ color: v('text-secondary') }} className="text-sm">لا توجد أسباب اشتباه مسجلة في هذا البلاغ حتى الآن.</p>
              )}
            </div>
          </section>

          {/* Evidence Grid */}
          {(report.gold_items?.length > 0 || report.goldItems?.length > 0) && (
            <section className="space-y-8">
              <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div style={{ backgroundColor: v('amber-bg'), color: v('amber'), borderColor: v('amber-bg') }} className="w-14 h-14 rounded-2xl flex items-center justify-center border shadow-xl">
                    <BeakerIcon className="w-7 h-7" />
                  </div>
                    <div>
                    <h3 style={{ color: v('text-primary') }} className="text-xl font-black tracking-tight leading-none">المصاغ الذهبي المضبوط</h3>
                    <p style={{ color: v('amber') }} className="meta-label">Evidence Correlation</p>
                  </div>
                </div>
                <span style={{ color: v('text-muted') }} className="meta-label">المرتكز على نتائج التحقيق الأولي</span>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AnimatePresence mode="popLayout">
                  {(report.goldItems || report.gold_items)?.map((item: GoldItem, idx: number) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      style={{ backgroundColor: v('bg-card'), borderColor: v('border') }}
                      className="border p-4 md:p-8 rounded-3xl hover:border-amber-500/40 transition-all group/item relative overflow-hidden"
                    >
                      <div style={{ backgroundColor: v('amber-bg') }} className="absolute top-0 left-0 w-1.5 h-full opacity-0 group-hover/item:opacity-100 transition-opacity" />
                      {storageUrl(item.image_path) && (
                        <div
                          className="mb-5 h-56 rounded-2xl overflow-hidden border relative z-10"
                          style={{ borderColor: v('border'), backgroundColor: v('bg-sidebar') }}
                        >
                          <img
                            src={storageUrl(item.image_path)!}
                            alt="صورة قطعة الذهب"
                            className="w-full h-full object-cover transition-transform duration-500 group-hover/item:scale-105"
                          />
                        </div>
                      )}
                      <div className="flex items-center gap-6 relative z-10">
                        <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('amber') }} className="w-16 h-16 rounded-2xl border flex items-center justify-center shadow-lg group-hover/item:scale-110 group-hover/item:rotate-3 transition-transform shrink-0">
                          <ScaleIcon className="w-8 h-8" />
                        </div>
                        <div className="space-y-2 flex-1">
                          <div style={{ color: v('amber') }} className="meta-label opacity-40">Asset</div>
                           <div style={{ color: v('text-primary') }} className="text-lg font-black tracking-tight group-hover/item:text-[var(--amber)] transition-colors">{item.type}</div>
                          <div className="flex flex-wrap items-center gap-3 mt-3 meta-label">
                            <span style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('text-secondary') }} className="px-3 py-1 rounded-lg border">{item.weight}g</span>
                            <span style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('text-secondary') }} className="px-3 py-1 rounded-lg border">{item.karat}K</span>
                            {item.serial_number && <span style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('text-secondary') }} className="px-3 py-1 rounded-lg border">#{item.serial_number}</span>}
                          </div>
                          {item.description && (
                            <p style={{ color: v('text-secondary') }} className="text-sm leading-relaxed mt-3">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </section>
          )}

          {/* Advanced Analytics */}
          <ReportAdvancedStats report={report} v={v} />
        </div>
      </div>
    </div>
  );
};

export default ReportDetails;
