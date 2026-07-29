import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import { 
  BriefcaseIcon, 
  UserIcon, 
  CalendarIcon, 
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  ArrowPathIcon,
  ScaleIcon,
  LinkIcon,
  ArrowUpRightIcon,
  HashtagIcon,
  ShieldExclamationIcon,
  BuildingStorefrontIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

type Person = {
  id: number | string;
  full_name?: string;
  national_id?: string;
};

type Report = {
  id: number | string;
  person?: Person;
  shop?: { name?: string } | null;
  risk_level?: 'high' | 'low' | string;
  created_at: string;
};

type Investigation = {
  id: number | string;
  title?: string;
  case_number?: string;
  created_at: string;
  status?: string;
  description?: string;
  reports?: Report[];
  persons?: Person[];
  assigned_to?: { name?: string } | null;
  priority?: string;
  conclusion?: string;
};

const InvestigationDetails: React.FC = () => {
  usePageTitle('investigations');
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: investigation, isLoading, refetch } = useQuery<Investigation | undefined>({
    queryKey: ['investigation', id],
    queryFn: async (): Promise<Investigation> => {
      const res = await api.get(`/api/investigations/${id}`);
      return res.data as Investigation;
    }
  });

  const getStatusLabel = (status?: string) => {
    switch (status) {
      case 'open': return 'مفتوحة';
      case 'in_progress': return 'قيد التحقيق';
      case 'suspended': return 'معلقة';
      case 'closed': return 'مغلقة';
      default: return status || '';
    }
  };

  if (isLoading) return (
    <div className="max-w-[1400px] mx-auto space-y-12 animate-pulse px-4">
      <div className="h-64 rounded-3xl" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 h-[600px] rounded-3xl" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }} />
        <div className="h-[600px] rounded-3xl" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }} />
      </div>
    </div>
  );

  if (!investigation) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-8 text-center">
       <div className="p-10 rounded-3xl" style={{ backgroundColor: v('red-bg'), border: `1px solid ${v('red')}`, color: v('red') }}>
         <ShieldExclamationIcon className="w-16 h-16" />
       </div>
       <div className="space-y-3">
          <h2 className="text-3xl font-black tracking-tighter" style={{ color: v('text-primary') }}>الملف القضائي غير موجود</h2>
          <p className="font-bold uppercase tracking-widest text-xs" style={{ color: v('text-muted') }}>لم يتم العثور على هذا الملف في السجل المركزي للتحقيقات</p>
       </div>
       <button onClick={() => navigate('/investigations')} className="vercel-button-primary py-4 px-12 rounded-2xl">
         <span className="meta-label">العودة لمركز التحقيقات</span>
       </button>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <button 
            onClick={() => navigate(-1)}
            className="vercel-button-ghost px-6 py-2.5 rounded-xl flex items-center gap-3 group mb-4"
          >
            <ChevronLeftIcon className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
            <span className="meta-label">العودة لمركز العمليات</span>
          </button>
          
          <div className="flex items-center gap-4">
            <div className={`w-3 h-3 rounded-full animate-pulse`} style={{ backgroundColor: investigation.status === 'closed' ? v('emerald') : v('gold') }} />
            <span className="meta-label" style={{ color: investigation.status === 'closed' ? v('emerald') : v('gold') }}>
              {investigation.status === 'closed' ? 'ملف مُؤرشف' : 'ملف تحقيق نشط'}
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>تفاصيل الملف القضائي</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => refetch()}
            className="vercel-button-secondary p-5 rounded-2xl group"
          >
            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'}`} />
          </button>
          <button className="vercel-button-primary px-10 py-5 rounded-2xl">
            <span className="meta-label">تصدير المحضر الجنائي</span>
          </button>
        </div>
      </header>

      {/* Hero Case Card */}
      <section className="vercel-card p-4 md:p-8 lg:p-12 rounded-3xl relative overflow-hidden group">
        <div className="absolute inset-0 pointer-events-none" style={{ background: `linear-gradient(135deg, ${v('gold-glow')}, transparent 70%)` }} />
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div className="w-40 h-40 rounded-3xl flex items-center justify-center relative overflow-hidden group-hover:scale-105 transition-all duration-700"
              style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}` }}>
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: `linear-gradient(135deg, ${v('gold-dim')}, transparent)` }} />
              <BriefcaseIcon className="w-20 h-20 group-hover:text-[var(--gold)] transition-all duration-700 group-hover:scale-110 group-hover:rotate-3" style={{ color: v('gold'), opacity: 0.3 }} />
            </div>
            <div className="text-center md:text-right space-y-4">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter leading-none" style={{ color: v('text-primary') }}>{investigation.title}</h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 pt-2">
                <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                  <HashtagIcon className="w-5 h-5" style={{ color: v('gold'), opacity: 0.5 }} />
                  <span className="meta-label" style={{ color: v('gold'), opacity: 0.5 }}>رقم القضية:</span>
                  <span className="font-mono font-bold tracking-widest" style={{ color: v('text-primary') }}>{investigation.case_number}</span>
                </div>
                <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                  <CalendarIcon className="w-5 h-5" style={{ color: v('gold'), opacity: 0.5 }} />
                  <span className="text-sm font-bold" style={{ color: v('text-secondary') }}>{new Date(investigation.created_at).toLocaleDateString('ar-SY', { dateStyle: 'full' })}</span>
                </div>
              </div>
            </div>
          </div>
          
           <div className="vercel-card px-8 md:px-16 py-6 md:py-10 rounded-3xl text-center min-w-[240px] md:min-w-[280px] group/score relative overflow-hidden">
            <div className="meta-label mb-4" style={{ color: v('gold'), opacity: 0.5 }}>حالة القضية</div>
            <div className={`text-4xl font-black tracking-tighter transition-all duration-700 group-hover/score:scale-110 ${
              investigation.status === 'closed' ? '' : ''
            }`} style={{ color: investigation.status === 'closed' ? v('emerald') : v('gold') }}>
              {getStatusLabel(investigation.status)}
            </div>
            <div className="mt-4 flex items-center justify-center gap-2">
               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: investigation.status === 'closed' ? v('emerald') : v('gold') }} />
               <span className="meta-label" style={{ color: v('text-muted') }}>سجيل السيادة مُقفل</span>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        <div className="lg:col-span-2 space-y-16">
          {/* Description & Facts */}
          <section className="vercel-card p-4 md:p-8 lg:p-12 rounded-3xl space-y-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1 h-full rounded-full" style={{ backgroundColor: v('gold') }} />
            <h3 className="text-2xl font-black flex items-center gap-6 tracking-tight pb-8" style={{ color: v('text-primary'), borderBottom: `1px solid ${v('border')}` }}>
               <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow'), color: v('gold'), border: `1px solid ${v('gold-dim')}` }}>
                 <DocumentTextIcon className="w-8 h-8" />
               </div>
               محضر الوقائع والاشتباهات الجنائية
            </h3>
            <p className="text-xl leading-[1.8] font-bold pr-4" style={{ color: v('text-secondary') }}>
              {investigation.description || 'لا توجد بيانات وصفية مسجلة لهذا الملف القضائي في السجل المركزي حتى الآن.'}
            </p>
          </section>

          {/* Evidence & Linked Reports */}
          <section className="space-y-12">
            <header className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                 <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow'), color: v('gold'), border: `1px solid ${v('gold-dim')}` }}>
                   <ShieldCheckIcon className="w-8 h-8" />
                 </div>
                 <div>
                      <h3 className="text-2xl font-black tracking-tighter leading-none" style={{ color: v('text-primary') }}>الأحراز والبيانات المرتبطة</h3>
                      <p className="meta-label mt-1.5" style={{ color: v('gold'), opacity: 0.5 }}>Linked Evidence & Security Reports</p>
                 </div>
              </div>
              <div className="flex items-center gap-4 px-6 py-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                    <span className="meta-label" style={{ color: v('text-muted') }}>الإجمالي:</span>
                 <span className="text-lg font-black" style={{ color: v('text-primary') }}>{investigation.reports?.length || 0}</span>
              </div>
            </header>
            
            <div className="grid grid-cols-1 gap-6">
              {investigation.reports?.map((report: Report, i: number) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => navigate(`/reports/${report.id}`)}
                    className="vercel-card p-4 md:p-8 rounded-3xl cursor-pointer group transition-all hover:shadow-xl"
                    style={{ borderColor: v('border'), boxShadow: `0 0 0 1px ${v('border')}` }}
                  >
                   <div className="flex items-center gap-6 md:gap-8">
                     <div className="w-16 md:w-20 h-16 md:h-20 rounded-3xl flex items-center justify-center transition-all duration-700 group-hover:scale-110 group-hover:rotate-3 flex-shrink-0"
                       style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}`, color: v('gold') }}>
                       <ShieldCheckIcon className="w-8 md:w-10 h-8 md:h-10" />
                     </div>
                    <div className="space-y-2">
                       <div className="meta-label font-mono flex items-center gap-2" style={{ color: v('gold'), opacity: 0.6 }}>
                         <LinkIcon className="w-3 h-3" />
                         بلاغ #{report.id}
                       </div>
                      <div className="text-2xl font-black tracking-tighter group-hover:text-[var(--gold)] transition-colors leading-none mb-2"
                        style={{ color: v('text-primary') }}>
                        {report.person?.full_name || 'كيان مجهول'}
                      </div>
                      <div className="flex items-center gap-3">
                         <BuildingStorefrontIcon className="w-4 h-4" style={{ color: v('text-muted') }} />
                         <span className="meta-label" style={{ color: v('text-muted') }}>مصدر الضبط: {report.shop?.name}</span>
                      </div>
                    </div>
                  </div>
                   <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-10 mt-4 pt-4" style={{ borderTop: `1px solid ${v('border')}` }}>
                    <div className={`px-6 py-2 rounded-xl meta-label`} style={{
                      backgroundColor: report.risk_level === 'high' ? v('red-bg') : v('emerald-bg'),
                      color: report.risk_level === 'high' ? v('red') : v('emerald'),
                      border: `1px solid ${report.risk_level === 'high' ? v('red-border') : v('emerald-border')}`,
                    }}>
                      {report.risk_level === 'high' ? 'خطورة عالية' : 'روتيني'}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <div className="text-sm font-black tracking-tighter" style={{ color: v('text-primary') }}>{new Date(report.created_at).toLocaleDateString('ar-SY')}</div>
                      <div className="meta-label font-mono" style={{ color: v('text-muted') }}>{new Date(report.created_at).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                  </div>
                </motion.div>
              ))}
              
               {!investigation.reports?.length && (
                <div className="vercel-card py-20 md:py-40 text-center rounded-3xl" style={{ borderStyle: 'dashed' }}>
                  <div className="w-20 md:w-24 h-20 md:h-24 rounded-3xl flex items-center justify-center mx-auto mb-8"
                    style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}`, color: v('gold'), opacity: 0.3 }}>
                    <ShieldExclamationIcon className="w-10 md:w-12 h-10 md:h-12" />
                  </div>
                  <p className="meta-label max-w-xs mx-auto leading-relaxed" style={{ color: v('text-muted') }}>
                    لم يتم ربط أي أحراز أو بلاغات جنائية بهذا الملف القضائي حتى تاريخه.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Conclusion */}
          {investigation.conclusion && (
            <motion.section 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              className="p-4 md:p-8 lg:p-12 rounded-3xl space-y-8 relative overflow-hidden"
              style={{ backgroundColor: v('emerald-bg'), border: `1px solid ${v('emerald')}` }}
            >
              <div className="absolute top-0 left-0 w-32 h-32 rounded-full -translate-x-16 -translate-y-16" style={{ backgroundColor: v('emerald-bg') }} />
              <h3 className="text-2xl font-black tracking-tighter flex items-center gap-4" style={{ color: v('emerald') }}>
                 <CheckCircleIcon className="w-8 h-8" />
                 الاستنتاج والقرار العملياتي النهائي
              </h3>
              <p className="text-2xl leading-relaxed font-black italic pr-10" style={{ color: v('text-primary'), borderRight: `4px solid ${v('emerald')}` }}>
                {investigation.conclusion}
              </p>
            </motion.section>
          )}
        </div>

        {/* Tactical Sidebar */}
        <aside className="space-y-12">
          {/* Case Metadata */}
          <section className="vercel-card p-4 md:p-8 lg:p-10 rounded-3xl space-y-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full -translate-y-16 translate-x-16" style={{ backgroundColor: v('gold-glow') }} />
            <header className="pb-8" style={{ borderBottom: `1px solid ${v('border')}` }}>
               <h3 className="meta-label" style={{ color: v('gold'), opacity: 0.6 }}>Sovereign Case Intel</h3>
               <p className="meta-label mt-1" style={{ color: v('text-muted') }}>البيانات الإدارية المركزية</p>
            </header>
            
            <div className="space-y-8">
              <SidebarInfo label="المحقق المسؤول" value={investigation.assigned_to?.name || 'قيد التعيين...'} icon={UserIcon} />
              <SidebarInfo label="تاريخ فتح الملف" value={new Date(investigation.created_at).toLocaleDateString('ar-SY')} icon={CalendarIcon} />
              <SidebarInfo label="مستوى الأولوية" value={investigation.priority} icon={ExclamationTriangleIcon} priority={investigation.priority} />
              <SidebarInfo label="مؤشر الخطورة" value="78/100" icon={ScaleIcon} />
            </div>
          </section>

          {/* Subjects of Interest */}
          <section className="vercel-card p-4 md:p-8 lg:p-10 rounded-3xl space-y-10 relative overflow-hidden">
            <header className="pb-8 flex items-center justify-between" style={{ borderBottom: `1px solid ${v('border')}` }}>
              <div>
                 <h3 className="meta-label" style={{ color: v('gold'), opacity: 0.6 }}>Primary Suspects</h3>
                 <p className="meta-label mt-1" style={{ color: v('text-muted') }}>العناصر والمشتبه بهم</p>
              </div>
              <UserIcon className="w-6 h-6" style={{ color: v('gold'), opacity: 0.2 }} />
            </header>
            
            <div className="space-y-6">
              {investigation.persons?.map((person: Person, i: number) => (
                <Link to={`/persons/${person.id}`} key={person.id}>
                  <motion.div 
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="flex items-center gap-4 md:gap-6 p-4 md:p-6 rounded-2xl transition-all duration-500 group mb-4"
                    style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}
                  >
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black transition-all duration-700 group-hover:scale-110 group-hover:rotate-6"
                      style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}`, color: v('gold') }}>
                      {person.full_name?.[0] || '?'}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <div className="text-lg font-black tracking-tighter truncate group-hover:text-[var(--gold)] transition-colors leading-none mb-2" style={{ color: v('text-primary') }}>{person.full_name}</div>
                      <div className="meta-label font-mono leading-none" style={{ color: v('text-muted') }}>{person.national_id}</div>
                    </div>
                  </motion.div>
                </Link>
              ))}
              
              {!investigation.persons?.length && (
                <div className="text-center py-24 space-y-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto"
                    style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}`, color: v('gold'), opacity: 0.3 }}>
                    <UserIcon className="w-8 h-8" />
                  </div>
                  <p className="meta-label leading-loose" style={{ color: v('text-muted') }}>
                    لم يتم رصد عناصر مرتبطة<br/>بهذا الملف القضائي
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Admin Actions */}
          <section className="vercel-card p-4 md:p-8 lg:p-10 rounded-3xl space-y-8">
            <div className="flex items-center gap-4">
               <ShieldCheckIcon className="w-6 h-6" style={{ color: v('gold') }} />
               <h3 className="meta-label" style={{ color: v('gold') }}>Operational Actions</h3>
            </div>
            <div className="space-y-4">
              <button className="w-full h-12 md:h-16 vercel-button-primary rounded-2xl flex items-center justify-center gap-4 group">
                <ArrowUpRightIcon className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                <span className="meta-label">تعديل محضر التحقيق</span>
              </button>
              <button className="w-full h-12 md:h-16 rounded-2xl vercel-button-secondary flex items-center justify-center">
                <span className="meta-label">تعليق التحقيق مؤقتاً</span>
              </button>
              <button className="w-full h-12 md:h-16 rounded-2xl flex items-center justify-center transition-all"
                style={{ backgroundColor: v('emerald-bg'), border: `1px solid ${v('emerald')}`, color: v('emerald') }}>
                <span className="meta-label">إغلاق وأرشفة الملف</span>
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

type SidebarInfoProps = {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  priority?: string;
};

const SidebarInfo: React.FC<SidebarInfoProps> = ({ label, value, icon: Icon, priority }) => (
  <div className="flex items-start gap-6 group">
    <div className="p-4 rounded-2xl transition-all duration-700 group-hover:scale-110"
      style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}`, color: v('gold') }}>
      <Icon className="w-6 h-6" />
    </div>
    <div className="space-y-1.5">
      <div className="meta-label" style={{ color: v('gold'), opacity: 0.5 }}>{label}</div>
      <div className={`text-[15px] font-black tracking-tight leading-none ${
        priority === 'urgent' ? '' : ''
      } group-hover:text-[var(--text-primary)] transition-colors`}
        style={{ color: priority === 'urgent' ? v('red') : v('text-primary') }}>
        {value}
      </div>
    </div>
  </div>
);

export default InvestigationDetails;
