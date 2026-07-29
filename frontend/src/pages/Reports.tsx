import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ReportsCard from './ReportsCard';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import { downloadCSV, generatePrintTable } from '../utils/export';
import { 
  PlusIcon, 
  MagnifyingGlassIcon,
  ShieldExclamationIcon,
  CheckCircleIcon,
  ClockIcon,
  ArrowPathIcon,
  TrashIcon,
  PencilSquareIcon,
  DocumentMagnifyingGlassIcon,
  BuildingLibraryIcon,
  UserCircleIcon,
  ScaleIcon,
  ArrowDownTrayIcon,
  PrinterIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

const Reports: React.FC = () => {
  usePageTitle('reports');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  
  const { data: paginationData, isLoading, refetch } = useQuery({
    queryKey: ['reports', filter, search, page],
    queryFn: async () => {
      const res = await api.get('/api/reports', {
        params: { status: filter !== 'all' ? filter : undefined, search: search || undefined, page }
      });
      return res.data;
    }
  });

  const reports = paginationData?.data || [];
  
  const handleExportCSV = () => {
    if (!reports.length) return;
    const headers = [
      { key: 'report_number', label: 'رقم المرجع' },
      { key: 'status', label: 'الحالة' },
      { key: 'created_at', label: 'التاريخ' },
    ];
    downloadCSV(reports, headers, 'reports_archive');
  };

  const handlePrint = () => {
    if (!reports.length) return;
    const headers = [
      { key: 'report_number', label: 'رقم المرجع' },
      { key: 'status', label: 'الحالة' },
      { key: 'created_at', label: 'التاريخ' },
    ];
    generatePrintTable(reports, headers, 'سجل البلاغات الأمنية');
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/reports/${id}`);
      setConfirmDeleteId(null);
      refetch();
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء الحذف.');
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
            <div className="flex items-center gap-3">
            <div style={{ backgroundColor: v('gold') }} className="w-2 h-2 rounded-full animate-pulse" />
            <span style={{ color: v('gold') }} className="meta-label opacity-40 uppercase tracking-[0.3em]">نظام الأرشفة الجنائي</span>
          </div>
          <h1 style={{ color: v('text-primary') }} className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter">الأرشيف المركزي للبلاغات</h1>
          <p style={{ color: v('text-muted') }} className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed">
            مستودع البيانات الموحد للبلاغات الأمنية، الحوادث، وعمليات التدقيق في سوق الذهب
          </p>
        </div>
        
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => refetch()}
            className="vercel-button-secondary h-10 md:h-12 w-full sm:w-12 flex items-center justify-center p-0"
          >
            <ArrowPathIcon className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </motion.button>
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleExportCSV}
            className="vercel-button-secondary h-10 md:h-12 px-4 flex items-center justify-center gap-2"
            title="تصدير كملف CSV"
          >
            <ArrowDownTrayIcon className="w-5 h-5" />
            <span className="hidden sm:inline meta-label">تصدير</span>
          </motion.button>
          
          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handlePrint}
            className="vercel-button-secondary h-10 md:h-12 px-4 flex items-center justify-center gap-2"
            title="طباعة السجل"
          >
            <PrinterIcon className="w-5 h-5" />
            <span className="hidden sm:inline meta-label">طباعة</span>
          </motion.button>

          <Link to="/reports/create" className="w-full sm:w-auto">
            <motion.button 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="vercel-button-primary h-10 md:h-12 px-5 md:px-8 flex items-center justify-center gap-3 w-full sm:w-auto"
            >
              <PlusIcon className="w-5 h-5" />
              <span className="hidden sm:inline meta-label">فتح ملف بلاغ جديد</span>
            </motion.button>
          </Link>
        </div>
      </header>

      {/* Filters & Search */}
      <div className="flex flex-col lg:flex-row gap-6 px-2">
          <div className="flex-1 relative group">
          <div className="absolute inset-y-0 right-6 flex items-center pointer-events-none transition-transform group-focus-within:scale-110">
            <MagnifyingGlassIcon style={{ color: v('gold') }} className="w-6 h-6 opacity-30 group-focus-within:opacity-100 transition-all" />
          </div>
            <input 
            type="text" 
            placeholder="البحث برقم المرجع، الاسم، أو اسم المنشأة..." 
            className="vercel-input w-full h-12 md:h-16 pr-16 pl-8 rounded-2xl bg-[var(--input-bg)] border-[var(--border-color)] focus:bg-[var(--card-hover-bg)] transition-all text-sm md:text-lg tracking-tight font-medium"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2 p-2 rounded-2xl h-12 md:h-16" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }}>
          <FilterTab active={filter === 'all'} onClick={() => setFilter('all')} label="جميع السجلات" />
          <FilterTab active={filter === 'pending'} onClick={() => setFilter('pending')} label="قيد الانتظار" />
          <FilterTab active={filter === 'under_investigation'} onClick={() => setFilter('under_investigation')} label="تحت التحقيق" />
          <FilterTab active={filter === 'confirmed'} onClick={() => setFilter('confirmed')} label="تم الإغلاق" />
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="lg:hidden">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse mb-4">
              <div className="h-28 rounded-2xl" style={{ backgroundColor: v('bg-card') }}></div>
            </div>
          ))
        ) : reports?.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-8 py-20">
            <div 
              style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('gold') }}
              className="w-20 h-20 rounded-[28px] border flex items-center justify-center shadow-2xl"
            >
              <ShieldExclamationIcon className="w-10 h-10 opacity-30" />
            </div>
            <div className="space-y-2 text-center">
              <h3 style={{ color: v('text-primary') }} className="text-lg font-black tracking-tighter">السجل المركزي فارغ</h3>
              <p style={{ color: v('text-muted') }} className="text-xs font-bold uppercase tracking-[0.2em]">لا يوجد بلاغات نشطة أو تطابق معايير البحث الحالية</p>
            </div>
            <button 
              onClick={() => { setSearch(''); setFilter('all'); }} 
              className="vercel-button-secondary py-3 px-10 text-xs"
            >
              إعادة تعيين
            </button>
          </div>
        ) : (
          reports?.map((report: any) => (
            <ReportsCard key={report.id} report={report} onDelete={() => setConfirmDeleteId(report.id)} />
          ))
        )}
      </div>

      {/* Reports Cards Grid (desktop only) */}
      <div className="hidden lg:block px-2">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="h-80 rounded-3xl border"></div>
              </div>
            ))}
          </div>
        ) : reports?.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center gap-8 py-20 md:py-48"
          >
            <div 
              style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('gold') }}
              className="w-24 h-24 rounded-[32px] border flex items-center justify-center shadow-2xl"
            >
              <ShieldExclamationIcon className="w-12 h-12 opacity-30" />
            </div>
            <div className="space-y-2 text-center">
              <h3 style={{ color: v('text-primary') }} className="text-lg md:text-2xl font-black tracking-tighter">السجل المركزي فارغ</h3>
              <p style={{ color: v('text-muted') }} className="text-sm font-bold uppercase tracking-[0.2em]">لا يوجد بلاغات نشطة أو تطابق معايير البحث الحالية</p>
            </div>
            <motion.button 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setSearch(''); setFilter('all'); }} 
              className="vercel-button-secondary py-3 px-12"
            >
              إعادة تعيين قاعدة البيانات
            </motion.button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {reports?.map((report: any, idx: number) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.95 }}
                  transition={{ delay: idx * 0.05, duration: 0.3 }}
                  whileHover={{ y: -8, scale: 1.02 }}
                  style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }}
                  className="group relative border rounded-3xl overflow-hidden transition-all duration-300 hover:shadow-2xl"
                >
                  {/* Gradient Overlay */}
                  <div className="absolute top-0 left-0 right-0 h-1.5" style={{ backgroundColor: v('gold') }} />
                  <div className="absolute inset-0 bg-gradient-to-br from-[var(--gold-glow)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  <div className="relative z-10 p-5 md:p-8 space-y-6">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-2">
                          <div style={{ backgroundColor: v('gold') }} className="w-2 h-2 rounded-full animate-pulse" />
                          <span style={{ color: v('text-secondary') }} className="text-xs font-black font-mono uppercase tracking-wider">#{report.report_number}</span>
                        </div>
                        <h3 style={{ color: v('text-primary') }} className="text-lg font-black tracking-tight group-hover:text-brand-gold transition-colors">
                          {report.person?.full_name || 'غير معروف'}
                        </h3>
                      </div>
                      <StatusBadge status={report.status} />
                    </div>

                    {/* Divider */}
                    <div style={{ borderColor: v('border') }} className="border-t" />

                    {/* Content */}
                    <div className="space-y-4">
                      {/* Shop Info */}
                      <div className="flex items-start gap-3">
                        <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('gold') }} className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 opacity-70 group-hover:opacity-100 transition-all">
                          <BuildingLibraryIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p style={{ color: v('text-secondary') }} className="text-xs font-bold uppercase tracking-wider opacity-60">المنشأة</p>
                          <p style={{ color: v('text-primary') }} className="text-sm font-black truncate group-hover:text-brand-gold transition-colors">
                            {report.shop?.name || 'غير محدد'}
                          </p>
                        </div>
                      </div>

                      {/* Person Info */}
                      <div className="flex items-start gap-3">
                        <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('gold') }} className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 opacity-70 group-hover:opacity-100 transition-all">
                          <UserCircleIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p style={{ color: v('text-secondary') }} className="text-xs font-bold uppercase tracking-wider opacity-60">الهوية</p>
                          <p style={{ color: v('text-primary') }} className="text-sm font-black font-mono truncate">
                            {report.person?.national_id || 'غير مسجل'}
                          </p>
                        </div>
                      </div>

                      {/* Date Info */}
                      <div className="flex items-start gap-3">
                        <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('gold') }} className="w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 opacity-70 group-hover:opacity-100 transition-all">
                          <ClockIcon className="w-5 h-5" />
                        </div>
                        <div className="flex-1">
                          <p style={{ color: v('text-secondary') }} className="text-xs font-bold uppercase tracking-wider opacity-60">التاريخ والوقت</p>
                          <div className="flex flex-col gap-1 text-sm">
                            <p style={{ color: v('text-primary') }} className="font-bold">{new Date(report.created_at).toLocaleDateString('ar-SY')}</p>
                            <p style={{ color: v('text-secondary') }} className="font-mono text-xs">{new Date(report.created_at).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Divider */}
                    <div style={{ borderColor: v('border') }} className="border-t" />

                    {/* Actions */}
                    <div className="grid grid-cols-3 gap-2">
                      <Link 
                        to={`/reports/${report.id}`} 
                        title="عرض السجل الجنائي"
                        className="vercel-button-secondary px-3 py-3 text-xs font-bold rounded-2xl flex items-center justify-center gap-1.5 transition-all hover:scale-105 active:scale-95"
                      >
                        <DocumentMagnifyingGlassIcon className="w-4 h-4" />
                        <span className="hidden sm:inline">عرض</span>
                      </Link>
                      <Link 
                        to={`/reports/${report.id}/edit`} 
                        title="تعديل الإفادة"
                        className="vercel-button-secondary px-3 py-3 text-xs font-bold rounded-2xl flex items-center justify-center gap-1.5 transition-all hover:scale-105 active:scale-95"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                        <span className="hidden sm:inline">تعديل</span>
                      </Link>
                      <button 
                        onClick={() => setConfirmDeleteId(report.id)}
                        title="حذف نهائي"
                        className="vercel-button-ghost px-3 py-3 text-xs font-bold rounded-2xl flex items-center justify-center gap-1.5 transition-all hover:scale-105 active:scale-95" style={{ color: v('red') }}
                      >
                        <TrashIcon className="w-4 h-4" />
                        <span className="hidden sm:inline">حذف</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
        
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

      <ConfirmDialog
        isOpen={confirmDeleteId !== null}
        title="حذف البلاغ"
        message="هل أنت متأكد من حذف هذا البلاغ نهائياً؟ لا يمكن التراجع عن هذا الإجراء."
        confirmLabel="حذف"
        cancelLabel="إلغاء"
        variant="danger"
        onConfirm={() => { if (confirmDeleteId !== null) handleDelete(confirmDeleteId); }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};

const FilterTab = ({ active, onClick, label }: any) => (
  <button 
    onClick={onClick}
    style={{ color: active ? v('text-on-gold') : v('text-secondary') }}
    className="px-6 py-2.5 rounded-xl meta-label transition-all whitespace-nowrap relative z-10 hover:brightness-110"
  >
    {active && (
      <motion.div 
        layoutId="active-tab"
        style={{ backgroundColor: v('gold'), boxShadow: `0 8px 20px ${v('gold-dim')}` }}
        className="absolute inset-0 rounded-xl -z-10"
      />
    )}
    {label}
  </button>
);

const RiskBadge = ({ level }: { level: string }) => {
  const config: any = {
    high: { text: v('red'), bg: v('red-bg') },
    medium: { text: v('amber'), bg: v('amber-bg') },
    low: { text: v('emerald'), bg: v('emerald-bg') }
  };
  const current = config[level] || config.low;
  const labels: any = { high: 'مستوى خطر مرتفع', medium: 'تحذير متوسط', low: 'منخفض المخاطر' };
  
  return (
    <span 
      style={{ 
        color: current.text, 
        backgroundColor: current.bg, 
        borderColor: current.bg 
      }} 
      className="px-5 py-2 rounded-full meta-label font-black uppercase tracking-widest border flex items-center gap-2"
    >
      <div className="w-1.5 h-1.5 rounded-full bg-current" />
      {labels[level]}
    </span>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const icons: any = {
    pending: <ClockIcon className="w-4 h-4" />,
    under_investigation: <ScaleIcon className="w-4 h-4" />,
    confirmed: <CheckCircleIcon className="w-4 h-4" />,
  };
  const labels: any = {
    pending: 'في حالة انتظار',
    under_investigation: 'تحت التحقيق',
    confirmed: 'مؤكد / مقفل',
  };
  
  const config: any = {
    pending: { text: v('text-secondary'), bg: v('border') },
    under_investigation: { text: v('gold'), bg: v('gold-glow') },
    confirmed: { text: v('emerald'), bg: v('emerald-bg') }
  };
  const current = config[status] || config.pending;

  return (
    <div style={{ color: current.text }} className="flex items-center gap-3">
      <div style={{ backgroundColor: current.bg, borderColor: current.bg }} className="p-1.5 rounded-lg border">
        {icons[status]}
      </div>
      <span className="meta-label tracking-tight">{labels[status]}</span>
    </div>
  );
};

export default Reports;
