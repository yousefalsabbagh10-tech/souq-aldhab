import React from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import api from '../lib/axios';
import {
  BuildingStorefrontIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  MapPinIcon,
  UserGroupIcon,
  PhoneIcon,
  IdentificationIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ArrowPathIcon,
  CheckBadgeIcon,
  UserIcon,
  LinkIcon,
  ArrowUpRightIcon,
  FingerPrintIcon,
  ChevronLeftIcon,
  HashtagIcon
} from '@heroicons/react/24/outline';
import { usePageTitle } from '../hooks/usePageTitle';

const v = (name: string) => `var(--${name})`;

const ShopDetails: React.FC = () => {
  usePageTitle('shops');
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: shop, isLoading, refetch } = useQuery({
    queryKey: ['shop', id],
    queryFn: async () => {
      const res = await api.get(`/api/shops/${id}`);
      return res.data;
    }
  });

  const { data: stats } = useQuery({
    queryKey: ['shop-stats', id],
    queryFn: async () => {
      const res = await api.get(`/api/shops/${id}/statistics`);
      return res.data;
    },
    enabled: !!id
  });

  if (isLoading) return (
    <div className="max-w-[1400px] mx-auto space-y-12 animate-pulse px-4">
      <div className="h-64 rounded-[3.5rem] border" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-40 rounded-[2.5rem] border" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 h-[600px] rounded-[3.5rem] border" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} />
        <div className="h-[600px] rounded-[3.5rem] border" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} />
      </div>
    </div>
  );

  if (!shop) return (
    <div className="flex flex-col items-center justify-center h-[60vh] gap-8 text-center">
       <div className="p-10 rounded-[2.5rem] border" style={{ backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red') }}>
         <ExclamationTriangleIcon className="w-16 h-16" />
       </div>
       <div className="space-y-3">
          <h2 className="text-3xl font-black tracking-tighter" style={{ color: v('text-primary') }}>المنشأة غير مسجلة</h2>
          <p className="font-bold uppercase tracking-widest text-xs" style={{ color: v('text-secondary') }}>لم يتم العثور على هذا الكيان في قاعدة البيانات السيادية</p>
       </div>
       <button onClick={() => navigate('/shops')} className="vercel-button-ghost py-4 px-12 rounded-2xl">العودة لقائمة المنشآت</button>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <button 
            onClick={() => navigate(-1)}
            className="vercel-button-ghost px-6 py-2.5 rounded-xl meta-label flex items-center gap-3 group mb-4"
          >
            <ChevronLeftIcon className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
            العودة للسجل المركزي
          </button>
          
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: v('emerald') }} />
            <span className="meta-label" style={{ color: v('emerald') }}>Verified Entity Profile</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>تفاصيل المنشأة التجارية</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => refetch()}
            className="vercel-button-secondary p-5 rounded-2xl group"
          >
            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-700'}`} />
          </button>
          <button 
            className="vercel-button-primary px-10 py-5 rounded-2xl meta-label"
            style={{ boxShadow: `0 20px 50px ${v('gold-dim')}` }}
          >
            تحميل الملف الضريبي الموحد
          </button>
        </div>
      </header>

      {/* Hero Profile Card */}
      <section className="vercel-card p-4 md:p-6 lg:p-8 rounded-[2.5rem] md:rounded-[4rem] relative overflow-hidden group">
        <div 
          className="absolute inset-0 pointer-events-none" 
          style={{ backgroundImage: `linear-gradient(to top right, ${v('gold-glow')}, transparent)` }}
        />
        
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12">
            <div 
              className="w-20 h-20 md:w-24 md:h-24 lg:w-32 lg:h-32 rounded-[1.5rem] md:rounded-[2.5rem] border flex items-center justify-center relative overflow-hidden group-hover:border-brand-gold transition-all duration-700"
              style={{ backgroundColor: v('bg-sidebar'), borderColor: v('gold-dim') }}
            >
              <div 
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" 
                style={{ backgroundImage: `linear-gradient(to bottom right, ${v('gold-glow')}, transparent)` }}
              />
              <BuildingStorefrontIcon 
                className="w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 transition-all duration-700 group-hover:scale-110 group-hover:rotate-3" 
                style={{ color: v('gold'), opacity: 0.3 }}
              />
            </div>
            <div className="text-center md:text-right space-y-4">
              <h1 className="text-xl md:text-2xl lg:text-3xl xl:text-4xl font-black tracking-tighter flex items-center justify-center md:justify-start gap-4 leading-none" style={{ color: v('text-primary') }}>
                {shop.name}
                {shop.trust_score > 90 && (
                  <CheckBadgeIcon className="w-10 h-10 shadow-2xl animate-in zoom-in duration-1000" style={{ color: v('emerald') }} />
                )}
              </h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 pt-2">
                <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl border group/id" style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}>
                  <IdentificationIcon className="w-5 h-5 transition-colors" style={{ color: v('gold'), opacity: 0.5 }} />
                  <span className="meta-label" style={{ color: v('text-secondary'), opacity: 0.7 }}>Licence Index:</span>
                  <span className="font-mono font-bold tracking-widest" style={{ color: v('text-primary') }}>{shop.license_number}</span>
                </div>
                <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl border" style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}>
                  <MapPinIcon className="w-5 h-5" style={{ color: v('gold'), opacity: 0.5 }} />
                  <span className="text-sm font-bold" style={{ color: v('text-secondary') }}>{shop.address || 'دمشق، سوق الصاغة المركزي'}</span>
                </div>
              </div>
            </div>
          </div>
          
           <div 
             className="vercel-card px-8 md:px-12 lg:px-16 py-6 md:py-8 lg:py-10 rounded-[2rem] md:rounded-[3rem] text-center min-w-[240px] group/score relative overflow-hidden border"
             style={{ borderColor: v('gold-dim'), backgroundColor: v('bg-sidebar') }}
           >
            <div className="absolute inset-0 opacity-0 group-hover/score:opacity-100 transition-opacity" style={{ backgroundImage: `linear-gradient(to bottom, ${v('gold-glow')}, transparent)` }} />
            <div className="meta-label mb-4" style={{ color: v('text-secondary'), opacity: 0.6 }}>Integrity Index</div>
            <div 
              className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black tracking-tighter transition-all duration-700 group-hover/score:scale-110"
              style={{
                color: shop.trust_score >= 80 ? v('emerald') : shop.trust_score >= 50 ? v('gold') : v('red')
              }}
            >
              {shop.trust_score}%
            </div>
            <div className="mt-4 h-1.5 w-24 mx-auto rounded-full overflow-hidden" style={{ backgroundColor: v('border') }}>
               <motion.div 
                 initial={{ width: 0 }}
                 animate={{ width: `${shop.trust_score}%` }}
                 transition={{ duration: 1.5, ease: "easeOut" }}
                 className="h-full"
                 style={{
                   backgroundColor: shop.trust_score >= 80 ? v('emerald') : shop.trust_score >= 50 ? v('gold') : v('red')
                 }}
               />
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8 lg:gap-10">
        {[
          { label: 'إجمالي العمليات الموثقة', value: stats?.total_reports ?? shop.total_reports, icon: ShieldCheckIcon, color: v('gold') },
          { label: 'بلاغات الاشتباه المؤكدة', value: stats?.confirmed_reports ?? shop.confirmed_reports, icon: ExclamationTriangleIcon, color: v('red') },
          { label: 'العمليات الملغاة/المنتهية', value: stats?.false_reports ?? shop.false_reports, icon: ChartBarIcon, color: v('emerald') },
          { label: 'الكادر المسجل المعتمد', value: shop.employees?.length ?? '—', icon: UserGroupIcon, color: v('gold') },
        ].map((item, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="vercel-card p-4 md:p-6 lg:p-8 group rounded-[1.5rem] md:rounded-[2rem] lg:rounded-[3rem]"
          >
            <div 
              className="p-3 md:p-4 w-fit rounded-xl md:rounded-2xl border mb-6 md:mb-8 group-hover:scale-110 transition-transform duration-500"
              style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: item.color }}
            >
               <item.icon className="w-6 h-6 md:w-8 md:h-8" />
            </div>
            <div className="text-3xl md:text-4xl lg:text-5xl font-black tracking-tighter mb-3 leading-none" style={{ color: v('text-primary') }}>{item.value ?? 0}</div>
            <div className="meta-label leading-relaxed max-w-[120px]" style={{ color: v('text-secondary'), opacity: 0.7 }}>{item.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        <div className="lg:col-span-2 space-y-16">
          {/* Detailed Info Section */}
           <section className="vercel-card p-4 md:p-6 lg:p-8 rounded-[2rem] md:rounded-[3.5rem] space-y-8 md:space-y-12">
            <h3 className="text-2xl font-black flex items-center gap-6 tracking-tight border-b pb-10" style={{ color: v('text-primary'), borderColor: v('border') }}>
               <div 
                 className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl border"
                 style={{ backgroundColor: v('gold-glow'), color: v('gold'), borderColor: v('gold-dim') }}
               >
                 <CheckBadgeIcon className="w-8 h-8" />
               </div>
               بيانات الاعتماد والترخيص الموثقة
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 md:gap-12">
              <InfoRow label="العنوان التفصيلي للمنشأة" value={shop.address} icon={MapPinIcon} />
              <InfoRow label="خط التواصل السريع" value={shop.phone} icon={PhoneIcon} />
              <InfoRow label="المالك / المدير المسؤول" value={shop.owner_name} icon={UserIcon} />
              <InfoRow label="تصنيف نشاط المنشأة" value={shop.type === 'sell' ? 'بيع فقط' : 'تجارة مجوهرات متكاملة'} icon={BuildingStorefrontIcon} />
            </div>
          </section>

          {/* Activity Log / Timeline */}
          <section className="space-y-12">
            <header className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                 <div 
                   className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl border"
                   style={{ backgroundColor: v('gold-glow'), color: v('gold'), borderColor: v('gold-dim') }}
                 >
                   <ClockIcon className="w-8 h-8" />
                 </div>
                 <div>
                    <h3 className="text-2xl font-black tracking-tighter leading-none" style={{ color: v('text-primary') }}>السجل الرقابي والعملياتي</h3>
                    <p className="meta-label mt-1.5" style={{ color: v('text-secondary'), opacity: 0.6 }}>Operational Audit Trail</p>
                 </div>
              </div>
              <div 
                className="h-px flex-1 mx-10" 
                style={{ backgroundImage: `linear-gradient(to left, ${v('gold-dim')}, transparent)` }}
              />
            </header>
            
            <div className="space-y-6 relative pr-8 border-r mr-4" style={{ borderColor: v('border') }}>
              {shop.reports?.slice(0, 10).map((report: any, i: number) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative"
                >
                  <div 
                    className="absolute -right-[37px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 z-10"
                    style={{ backgroundColor: v('bg-page'), borderColor: v('gold'), boxShadow: `0 0 15px ${v('gold-dim')}` }}
                  />
                  
                  <Link to={`/reports/${report.id}`} className="block group">
                    <div className="vercel-card p-4 md:p-6 lg:p-8 group-hover:translate-x-[-12px] transition-all duration-500 flex flex-col md:flex-row md:items-center justify-between gap-6 md:gap-8 rounded-[1.5rem] md:rounded-[2.5rem]">
                       <div className="flex items-center gap-4 md:gap-6 lg:gap-8">
                        <div 
                          className="w-14 h-14 md:w-16 md:h-16 lg:w-20 lg:h-20 rounded-xl md:rounded-[1.5rem] border group-hover:scale-110 group-hover:rotate-3 transition-all duration-700 flex items-center justify-center shadow-inner shrink-0"
                          style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}
                        >
                          <LinkIcon className="w-7 h-7 md:w-8 md:h-8 lg:w-10 lg:h-10" style={{ color: v('gold'), opacity: 0.4 }} />
                        </div>
                        <div className="space-y-2">
                          <div className="meta-label font-mono flex items-center gap-2" style={{ color: v('text-secondary'), opacity: 0.7 }}>
                             <HashtagIcon className="w-3 h-3" />
                             {report.report_number}
                          </div>
                          <div className="text-2xl font-black tracking-tighter group-hover:text-brand-gold transition-colors" style={{ color: v('text-primary') }}>{report.person?.full_name || 'كيان غير مسمى'}</div>
                          <div className="flex items-center gap-3">
                             <FingerPrintIcon className="w-4 h-4" style={{ color: v('text-muted') }} />
                             <span className="meta-label" style={{ color: v('text-secondary') }}>{report.person?.national_id}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-10">
                        <div 
                          className="px-6 py-2 rounded-xl border meta-label shadow-2xl backdrop-blur-xl transition-all"
                          style={{
                            color: report.risk_level === 'high' ? v('red') : v('emerald'),
                            borderColor: report.risk_level === 'high' ? v('red-bg') : v('emerald-bg'),
                            backgroundColor: report.risk_level === 'high' ? v('red-bg') : v('emerald-bg'),
                            boxShadow: `0 10px 20px ${report.risk_level === 'high' ? v('red-bg') : v('emerald-bg')}`
                          }}
                        >
                          {report.risk_level === 'high' ? 'High Risk Delta' : 'Routine Operation'}
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <div className="text-sm font-black tracking-tighter" style={{ color: v('text-primary') }}>{new Date(report.created_at).toLocaleDateString('ar-SY')}</div>
                          <div className="meta-label font-mono" style={{ color: v('text-muted') }}>{new Date(report.created_at).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' })}</div>
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
              
              {!shop.reports?.length && (
                <div className="vercel-card py-40 text-center border-dashed bg-transparent rounded-[3rem]" style={{ borderColor: v('border') }}>
                  <div 
                    className="w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-8 border"
                    style={{ backgroundColor: v('gold-glow'), borderColor: v('gold-dim'), color: v('gold'), opacity: 0.5 }}
                  >
                    <ShieldCheckIcon className="w-12 h-12" />
                  </div>
                  <p className="meta-label max-w-xs mx-auto leading-relaxed" style={{ color: v('text-secondary'), opacity: 0.7 }}>
                    لم يتم رصد أي أنشطة أو عمليات مسجلة في السجل الأمني الموحد لهذه المنشأة حتى تاريخه.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Tactical Sidebar */}
        <aside className="space-y-12">
          {/* Employee Management */}
          <section className="vercel-card p-10 rounded-[3rem] space-y-12 relative overflow-hidden">
            <div 
              className="absolute top-0 right-0 w-32 h-32 rounded-full -translate-y-16 translate-x-16" 
              style={{ backgroundColor: v('gold-glow') }}
            />
            <header className="border-b pb-8 flex items-center justify-between" style={{ borderColor: v('border') }}>
              <div>
                 <h3 className="meta-label" style={{ color: v('gold') }}>Verified Personnel</h3>
                 <p className="meta-label mt-1" style={{ color: v('text-secondary') }}>كادر العمل المعتمد أمنياً</p>
              </div>
              <UserGroupIcon className="w-6 h-6" style={{ color: v('gold'), opacity: 0.3 }} />
            </header>
            
            <div className="space-y-6">
              {shop.employees?.map((emp: any, i: number) => (
                <motion.div 
                  key={emp.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-6 p-6 rounded-[1.5rem] border hover:border-brand-gold transition-all duration-500 group cursor-default shadow-inner"
                  style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}
                >
                  <div 
                    className="w-16 h-16 rounded-2xl border flex items-center justify-center text-2xl font-black shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-700"
                    style={{ backgroundColor: v('bg-page'), borderColor: v('gold-dim'), color: v('gold') }}
                  >
                    {emp.name?.[0] || '?'}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="text-lg font-black tracking-tighter truncate group-hover:text-brand-gold transition-colors leading-none mb-2" style={{ color: v('text-primary') }}>{emp.name}</div>
                    <div className="meta-label leading-none" style={{ color: v('text-secondary'), opacity: 0.7 }}>{emp.role || 'Sales Associate'}</div>
                  </div>
                </motion.div>
              ))}
              
              {!shop.employees?.length && (
                <div className="text-center py-24 space-y-6">
                  <div 
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto border"
                    style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), color: v('gold'), opacity: 0.4 }}
                  >
                    <UserGroupIcon className="w-8 h-8" />
                  </div>
                  <p className="meta-label leading-loose" style={{ color: v('text-secondary'), opacity: 0.6 }}>
                    لم يتم التصريح ببيانات كادر<br/>العمل لهذه المنشأة
                  </p>
                </div>
              )}
            </div>
            
            <button 
              className="w-full py-5 rounded-2xl border meta-label transition-all shadow-xl"
              style={{ backgroundColor: v('gold-glow'), borderColor: v('gold-dim'), color: v('gold') }}
            >
               تعديل قائمة الموظفين
            </button>
          </section>

          {/* Administrative Control Center */}
          <section className="vercel-card p-10 rounded-[3rem] space-y-8 shadow-3xl border" style={{ backgroundColor: v('gold-glow'), borderColor: v('border') }}>
            <div className="flex items-center gap-4">
               <ShieldCheckIcon className="w-6 h-6" style={{ color: v('gold') }} />
               <h3 className="meta-label" style={{ color: v('gold') }}>Operational Controls</h3>
            </div>
            <div className="space-y-4">
              <button 
                className="w-full h-16 vercel-button-primary meta-label shadow-2xl rounded-2xl flex items-center justify-center gap-4 group"
                style={{ boxShadow: `0 8px 24px ${v('gold-dim')}` }}
              >
                <ArrowUpRightIcon className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                تعديل السجل الرسمي
              </button>
              <button 
                className="w-full h-16 rounded-2xl border meta-label transition-all"
                style={{ backgroundColor: v('bg-card'), borderColor: v('gold-dim'), color: v('text-primary') }}
              >
                تجميد الاعتماد الفوري
              </button>
              <button 
                className="w-full h-16 rounded-2xl border meta-label transition-all shadow-2xl"
                style={{ backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red') }}
              >
                سحب رخصة التداول الأمني
              </button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

const InfoRow = ({ label, value, icon: Icon }: any) => (
  <div className="flex items-start gap-4 md:gap-6 lg:gap-8 group">
    <div 
      className="p-3 md:p-4 rounded-xl md:rounded-[1.5rem] border flex items-center justify-center group-hover:scale-110 transition-all duration-700 shadow-inner shrink-0"
      style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('gold') }}
    >
      <Icon className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" />
    </div>
    <div className="space-y-1 md:space-y-2">
      <div className="meta-label text-xs md:text-sm" style={{ color: v('text-secondary') }}>{label}</div>
      <div className="text-base md:text-lg font-black tracking-tight leading-tight group-hover:text-brand-gold transition-colors" style={{ color: v('text-primary') }}>{value || '—'}</div>
    </div>
  </div>
);

export default ShopDetails;
