import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import { 
  ShieldCheckIcon, 
  ArrowPathIcon,
  ChevronLeftIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  CheckBadgeIcon,
  KeyIcon,
  FingerPrintIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

const EditReport: React.FC = () => {
  usePageTitle('reports');
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    suspicion_reasons: [] as string[],
    details: '',
    notes: '',
    has_invoice: false
  });

  const reasons = [
    { id: 'frequent_seller', label: 'بائع متكرر في السجلات' },
    { id: 'no_invoice', label: 'عدم وجود فاتورة أصلية معتمدة' },
    { id: 'suspicious_behavior', label: 'سلوك مريب أثناء عملية البيع' },
    { id: 'under_price', label: 'طلب سعر أقل من القيمة السوقية' },
    { id: 'damaged_gold', label: 'ذهب عليه آثار صهر أو تلف متعمد' },
    { id: 'similar_gold', label: 'مطابقة لمواصفات قطع مسروقة' },
  ];

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await api.get(`/api/reports/${id}`);
        const report = res.data;
        setFormData({
          suspicion_reasons: report.suspicion_reasons || [],
          details: report.details || '',
          notes: report.notes || '',
          has_invoice: report.has_invoice
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  const toggleReason = (reasonId: string) => {
    setFormData(prev => ({
      ...prev,
      suspicion_reasons: prev.suspicion_reasons.includes(reasonId)
        ? prev.suspicion_reasons.filter(r => r !== reasonId)
        : [...prev.suspicion_reasons, reasonId]
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/api/reports/${id}`, formData);
      navigate('/reports');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'فشل حفظ التعديلات. حاول مجدداً.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-6">
      <div style={{ borderColor: v('gold-dim'), borderTopColor: v('gold') }} className="w-16 h-16 border-4 rounded-full animate-spin" />
      <span style={{ color: v('gold') }} className="meta-label opacity-40">جاري استحضار الملف الأمني...</span>
    </div>
  );

  return (
    <div className="max-w-[1000px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <button 
            onClick={() => navigate(-1)}
            className="vercel-button-ghost px-6 py-2.5 rounded-xl meta-label flex items-center gap-3 group mb-4"
          >
            <ChevronLeftIcon className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
            إلغاء التعديل والعودة
          </button>
          
            <div className="flex items-center gap-4">
            <div style={{ backgroundColor: v('gold') }} className="w-3 h-3 rounded-full animate-pulse" />
            <span style={{ color: v('gold') }} className="meta-label">Official Report Amendment</span>
          </div>
          <h1 style={{ color: v('text-primary') }} className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter">تعديل البلاغ الأمني الموحد</h1>
          <p style={{ color: v('text-secondary') }} className="meta-label font-bold">تحديث البيانات الجنائية - سجل رقم <span style={{ color: v('gold') }} className="font-mono">#{id}</span></p>
        </div>
      </header>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Main Form Fields */}
          <section 
            style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }}
            className="vercel-card p-4 md:p-8 lg:p-10 rounded-3xl border space-y-10 relative overflow-hidden"
          >
            <div style={{ backgroundColor: v('gold') }} className="absolute top-0 right-0 w-1.5 h-full opacity-50" />
            
            <div className="space-y-6">
              <label style={{ color: v('text-primary') }} className="text-xl font-black flex items-center gap-4 tracking-tight">
                 <div style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), color: v('gold') }} className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm border">
                   <ExclamationTriangleIcon className="w-6 h-6" />
                 </div>
                 أسباب وتصنيف الاشتباه
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reasons.map((reason) => (
                  <motion.button
                    key={reason.id}
                    type="button"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => toggleReason(reason.id)}
                    style={formData.suspicion_reasons.includes(reason.id) ? {
                      backgroundColor: v('gold-glow'),
                      borderColor: v('gold'),
                      color: v('gold'),
                    } : {
                      backgroundColor: v('bg-sidebar'),
                      borderColor: v('border'),
                      color: v('text-secondary')
                    }}
                    className="p-5 rounded-2xl border text-right transition-all flex items-center justify-between group relative overflow-hidden shadow-sm"
                  >
                    <span className="text-sm font-bold tracking-tight relative z-10">{reason.label}</span>
                    {formData.suspicion_reasons.includes(reason.id) ? (
                      <CheckBadgeIcon className="w-6 h-6 relative z-10" />
                    ) : (
                      <div style={{ borderColor: v('border') }} className="w-5 h-5 rounded-full border-2 group-hover:border-gold/50 relative z-10 transition-colors" />
                    )}
                  </motion.button>
                ))}
              </div>
            </div>

            <div className="space-y-6 pt-4 border-t" style={{ borderColor: v('border') }}>
              <label style={{ color: v('text-primary') }} className="text-xl font-black flex items-center gap-3 tracking-tight">
                 <DocumentTextIcon style={{ color: v('gold') }} className="w-6 h-6 opacity-80" />
                 التفاصيل والوصف العملياتي
              </label>
              <textarea 
                className="vercel-input min-h-[160px] p-6 text-base font-medium leading-relaxed rounded-2xl w-full resize-y" 
                placeholder="يرجى كتابة تحديث تفصيلي للوقائع..."
                value={formData.details}
                onChange={(e) => setFormData({...formData, details: e.target.value})}
              />
            </div>
          </section>

          {/* Secure Notes Section */}
          <section 
            style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), boxShadow: v('shadow-md') }}
            className="vercel-card p-4 md:p-8 lg:p-10 rounded-3xl border space-y-6 relative overflow-hidden"
          >
            <div className="flex items-center gap-5 relative z-10">
               <div style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('gold') }} className="w-12 h-12 rounded-2xl border flex items-center justify-center shadow-sm">
                 <KeyIcon className="w-6 h-6" />
               </div>
               <div>
                  <h3 style={{ color: v('text-primary') }} className="text-xl font-black tracking-tighter">ملاحظات أمنية مشفرة</h3>
                  <p style={{ color: v('gold') }} className="meta-label opacity-60 mt-1">Classified Supervisor Notes</p>
               </div>
            </div>
            <textarea 
              className="vercel-input min-h-[120px] p-6 text-sm font-bold rounded-2xl w-full relative z-10 resize-y"
              placeholder="ملاحظات تظهر فقط للمشرفين والمحققين..."
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
            />
          </section>
        </div>

        {/* Sidebar Controls */}
        <aside className="space-y-8">
          <section 
            style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-md') }}
            className="vercel-card p-4 md:p-8 rounded-3xl border space-y-8 relative overflow-hidden"
          >
            <header style={{ borderBottomColor: v('border') }} className="border-b pb-6">
               <h3 style={{ color: v('gold') }} className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">Security Validation</h3>
               <p style={{ color: v('text-secondary') }} className="text-sm font-bold mt-2">تأكيد معايير النزاهة</p>
            </header>
            
            <div className="space-y-6">
              <div style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }} className="flex flex-wrap items-center justify-between p-5 rounded-2xl border group shadow-sm transition-all hover:border-gold/30 gap-4">
                 <div className="flex items-center gap-4 flex-1 min-w-[200px]">
                     <div className="p-3 rounded-xl shrink-0 transition-all duration-300" style={{ backgroundColor: formData.has_invoice ? v('emerald-bg') : v('red-bg'), color: formData.has_invoice ? v('emerald') : v('red') }}>
                       <ShieldCheckIcon className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                       <div style={{ color: v('text-primary') }} className="text-sm font-black leading-tight">وجود فاتورة أصلية</div>
                       <div style={{ color: v('text-secondary') }} className="text-[10px] font-bold uppercase tracking-widest leading-tight opacity-80 break-words">Authorized Receipt</div>
                    </div>
                 </div>
                 <button 
                   type="button"
                   onClick={() => setFormData({...formData, has_invoice: !formData.has_invoice})}
                   style={{ backgroundColor: formData.has_invoice ? v('emerald') : v('border-strong') }}
                   className={`w-12 h-7 rounded-full transition-colors duration-300 shadow-inner flex-shrink-0 flex items-center px-1 shrink-0 ${formData.has_invoice ? 'justify-end' : 'justify-start'}`}
                 >
                    <motion.div 
                      layout
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="w-5 h-5 rounded-full bg-white shadow-md"
                    />
                 </button>
              </div>

              <div style={{ backgroundColor: v('gold-glow'), borderColor: v('border') }} className="p-6 rounded-2xl border space-y-4">
                <div style={{ color: v('gold') }} className="flex items-center gap-3 opacity-90">
                    <FingerPrintIcon className="w-5 h-5" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.15em]">Digital Signature Required</span>
                  </div>
                 <p style={{ color: v('text-secondary') }} className="text-xs font-medium leading-relaxed opacity-90">
                   يتم توثيق كافة التعديلات في سجل التدقيق المركزي (Audit Log) مع إرفاق البصمة الرقمية للمسؤول لضمان النزاهة.
                 </p>
              </div>
            </div>
          </section>

          <div className="space-y-4 pt-4">
            <button 
              type="submit" 
              disabled={saving}
              className="w-full h-12 md:h-16 vercel-button-primary rounded-2xl text-sm font-bold uppercase tracking-widest shadow-lg flex items-center justify-center gap-3 group transition-all hover:-translate-y-1"
            >
              {saving ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : <CheckBadgeIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />}
              اعتماد التعديلات
            </button>
            <button 
              type="button"
              onClick={() => navigate('/reports')}
              style={{ borderColor: v('border'), color: v('text-primary'), backgroundColor: v('bg-card') }}
              className="w-full h-10 md:h-14 rounded-2xl border text-sm font-bold transition-colors hover:opacity-80"
            >
              إلغاء والعودة
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
};

export default EditReport;
