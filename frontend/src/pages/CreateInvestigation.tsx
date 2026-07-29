import React, { useState } from 'react';
import { usePageTitle } from '../hooks/usePageTitle';

import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../lib/axios';

import {
  ChevronLeftIcon,
  DocumentTextIcon,
  ShieldCheckIcon,
  SparklesIcon,
  ArrowPathIcon,
  ClipboardDocumentCheckIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';

const v = (name: string) => `var(--${name})`;

interface CreateInvestigationState {
  reportIds?: Array<string | number>;
  personIds?: Array<string | number>;
  title?: string;
  description?: string;
}

const CreateInvestigation: React.FC = () => {
  usePageTitle('investigations');
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = location.state as CreateInvestigationState | null;
  const [title, setTitle] = useState(prefill?.title ?? '');
  const [description, setDescription] = useState(prefill?.description ?? '');
  const [priority, setPriority] = useState('medium');
  const [reportIds, setReportIds] = useState(prefill?.reportIds?.join(', ') ?? '');
  const [personIds, setPersonIds] = useState(prefill?.personIds?.join(', ') ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      return alert('يرجى إدخال عنوان الملف.');
    }

    setIsSubmitting(true);

    try {
      const res = await api.post('/api/investigations', {
        title: title.trim(),
        description: description.trim(),
        priority,
        report_ids: reportIds
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
        person_ids: personIds
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean),
      });

      navigate(`/investigations/${res.data.id}`);
    } catch (err) {
      console.error(err);
      alert('حدث خطأ أثناء إنشاء ملف التحقيق. حاول مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-2" dir="rtl">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div style={{ backgroundColor: v('gold') }} className="w-2 h-2 rounded-full animate-pulse" />
            <span style={{ color: v('gold') }} className="meta-label opacity-40">سجل التحقيقات المركزية</span>
          </div>
          <h1 style={{ color: v('text-primary') }} className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter">إنشاء ملف تحقيق جديد</h1>
          <p style={{ color: v('text-muted') }} className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed">
            سجل القضايا الجنائية والتحقيقات الموحدة في سوق الذهب.
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate('/investigations')}
          className="vercel-button-ghost px-6 py-3 rounded-2xl meta-label"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          العودة لمركز التحقيقات
        </button>
      </header>

      {prefill?.reportIds?.length || prefill?.personIds?.length ? (
        <div className="vercel-card border border-[var(--border-color)] bg-[var(--bg-card)] p-6 rounded-3xl text-sm text-[var(--text-secondary)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="font-black text-[var(--text-primary)]">تم تعبئة بعض الحقول تلقائياً من البلاغ المرتبط</span>
              <p className="mt-2 text-xs text-[var(--text-muted)]">يمكنك تعديل الحقول قبل حفظ ملف التحقيق.</p>
            </div>
            <div className="flex flex-wrap gap-2 meta-label uppercase tracking-[0.3em] font-black">
              {prefill?.reportIds?.length ? <span className="px-3 py-2 rounded-2xl border border-[var(--border-color)]">بلاغات: {prefill.reportIds.join(', ')}</span> : null}
              {prefill?.personIds?.length ? <span className="px-3 py-2 rounded-2xl border border-[var(--border-color)]">أشخاص: {prefill.personIds.join(', ')}</span> : null}
            </div>
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-8">
        <div className="space-y-8">
          <section style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="border p-4 md:p-8 lg:p-10 rounded-3xl shadow-sm">
            <div className="flex items-center gap-4 mb-8">
              <div style={{ backgroundColor: v('gold-glow') }} className="w-14 h-14 rounded-3xl flex items-center justify-center text-[var(--gold)] shadow-xl">
                <ShieldCheckIcon className="w-7 h-7" />
              </div>
              <div>
                <p style={{ color: v('text-secondary') }} className="meta-label uppercase tracking-[0.3em]">الخطوة الأساسية</p>
                <h2 style={{ color: v('text-primary') }} className="text-3xl font-black tracking-tight">معلومات ملف التحقيق</h2>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block meta-label uppercase tracking-[0.3em] mb-2" style={{ color: v('text-secondary') }}>عنوان الملف</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: تحقيق في بلاغ مشتبه به رقم 234"
                  className="vercel-input w-full h-12 md:h-14 text-base md:text-lg px-4"
                />
              </div>

              <div>
                <label className="block meta-label uppercase tracking-[0.3em] mb-2" style={{ color: v('text-secondary') }}>ملخص التحقيق</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="سجل التفاصيل الأولية، صفة القضية، وتوصيف المخاطر." 
                  rows={8}
                  className="vercel-input w-full text-base md:text-lg min-h-[150px] md:min-h-[200px] resize-none px-4"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] gap-6">
                <div>
                  <label className="block meta-label uppercase tracking-[0.3em] mb-2" style={{ color: v('text-secondary') }}>أولوية التحقيق</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="vercel-input w-full h-12 md:h-14 text-base md:text-lg px-4"
                  >
                    <option value="urgent">عاجل جداً</option>
                    <option value="high">عالي</option>
                    <option value="medium">متوسط</option>
                    <option value="low">عادي</option>
                  </select>
                </div>

                <div>
                  <label className="block meta-label uppercase tracking-[0.3em] mb-2" style={{ color: v('text-secondary') }}>ربط البلاغات</label>
                  <input
                    value={reportIds}
                    onChange={(e) => setReportIds(e.target.value)}
                    placeholder="أدخل معرفات البلاغات مفصولة بفاصلة"
                    className="vercel-input w-full h-12 md:h-14 text-base md:text-lg px-4"
                  />
                </div>
              </div>

              <div>
                <label className="block meta-label uppercase tracking-[0.3em] mb-2" style={{ color: v('text-secondary') }}>ربط الأشخاص</label>
                <input
                  value={personIds}
                  onChange={(e) => setPersonIds(e.target.value)}
                  placeholder="أدخل معرفات الأشخاص مفصولة بفاصلة"
                  className="vercel-input w-full h-12 md:h-14 text-base md:text-lg px-4"
                />
                <p className="mt-2 meta-label uppercase tracking-[0.3em] text-[var(--text-muted)]">يمكن ترك هذا الحقل فارغاً إذا لم تكن المعرفات متاحة.</p>
              </div>
            </div>
          </section>

          <motion.div whileHover={{ y: -2 }} className="flex flex-col sm:flex-row items-stretch gap-4">
            <button
              onClick={() => navigate('/investigations')}
              className="vercel-button-ghost flex-1 py-4 rounded-3xl meta-label uppercase tracking-[0.3em]"
            >
              العودة لقائمة التحقيقات
            </button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="vercel-button-primary flex-1 h-12 md:h-auto md:py-4 rounded-3xl meta-label uppercase tracking-[0.3em]"
            >
              {isSubmitting ? 'جاري الإنشاء...' : 'إنشاء ملف التحقيق'}
            </button>
          </motion.div>
        </div>

        <aside className="space-y-6">
          <section style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} className="border p-4 md:p-8 rounded-3xl shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div style={{ backgroundColor: v('gold-glow') }} className="w-14 h-14 rounded-3xl flex items-center justify-center text-[var(--gold)] shadow-xl">
                <DocumentTextIcon className="w-7 h-7" />
              </div>
              <div>
                <p className="meta-label uppercase tracking-[0.3em]" style={{ color: v('text-secondary') }}>دليل سريع</p>
                <h2 className="text-xl font-black" style={{ color: v('text-primary') }}>المعلومات المطلوبة</h2>
              </div>
            </div>
            <ul className="space-y-4 text-sm text-[var(--text-secondary)] font-medium">
              <li className="flex items-start gap-3">
                <PlusIcon className="w-4 h-4 text-[var(--gold)] mt-1" />
                عنوان موجز يصف الشكوى والجهة المشبوهة.
              </li>
              <li className="flex items-start gap-3">
                <ShieldCheckIcon className="w-4 h-4 text-[var(--gold)] mt-1" />
                وصف دقيق للأسباب والتحقيقات الأولية يساعد على التوجيه.
              </li>
              <li className="flex items-start gap-3">
                <ClipboardDocumentCheckIcon className="w-4 h-4 text-[var(--gold)] mt-1" />
                الربط ببلاغات أو أشخاص معروفين يعزز قابلية المراجعة.
              </li>
              <li className="flex items-start gap-3">
                <SparklesIcon className="w-4 h-4 text-[var(--gold)] mt-1" />
                يمكن ترك بعض الحقول فارغة ثم تحديث الملف لاحقاً.
              </li>
            </ul>
          </section>

          <section style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }} className="border p-4 md:p-8 rounded-3xl">
            <h3 className="meta-label uppercase tracking-[0.3em]" style={{ color: v('text-secondary') }}>صيغة سريعة</h3>
            <p className="mt-4 text-sm font-medium" style={{ color: v('text-primary') }}>
              أولويات التحقيق تعتمد على تقييم المخاطر. اختر 'عاجل جداً' للملاحظات التي تضم تهديدات مباشرة أو مشتبه بهم معروفين.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default CreateInvestigation;
