import React, { useState } from 'react';
import { usePageTitle } from '../hooks/usePageTitle';

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/axios';

import { 
  UserIcon, 
  MapPinIcon, 
  PhoneIcon, 
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  DocumentMagnifyingGlassIcon,
  ArrowRightIcon,
  CalendarDaysIcon,
  IdentificationIcon,
  LinkIcon,
  ArrowPathIcon,
  ChatBubbleBottomCenterTextIcon,
  ChevronLeftIcon,
  BriefcaseIcon,
  GlobeAltIcon,
  FingerPrintIcon,
  HashtagIcon
} from '@heroicons/react/24/outline';

const v = (name: string) => `var(--${name})`;

const PersonDetails: React.FC = () => {
  usePageTitle('persons');
  const { id } = useParams();
  const navigate = useNavigate();
  const [isBlacklisting, setIsBlacklisting] = useState(false);
  const [blacklistReason, setBlacklistReason] = useState('');

  const { data: person, isLoading, isError, refetch } = useQuery({
    queryKey: ['person', id],
    queryFn: async () => {
      const res = await api.get(`/api/persons/${id}`);
      return res.data.data;
    }
  });

  const handleBlacklist = async () => {
    if (!blacklistReason) return alert('يرجى إدخال سبب الإدراج');
    try {
      await api.post('/api/blacklists', {
        person_id: id,
        reason: blacklistReason
      });
      setIsBlacklisting(false);
      refetch();
    } catch (err) {
      console.error('Blacklist Error:', err);
    }
  };

  if (isLoading) return (
    <div className="max-w-[1400px] mx-auto space-y-12 animate-pulse px-4">
      <div className="h-48 md:h-64 rounded-[2rem] md:rounded-[3rem] border" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-12">
        <div className="lg:col-span-2 h-[400px] md:h-[600px] rounded-[2rem] md:rounded-[3rem] border" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} />
        <div className="h-[400px] md:h-[600px] rounded-[2rem] md:rounded-[3rem] border" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }} />
      </div>
    </div>
  );

  if (isError) return (
    <div className="flex flex-col items-center justify-center h-[50vh] md:h-[60vh] gap-4 md:gap-6 text-center px-4">
       <div className="p-6 md:p-8 rounded-full border" style={{ backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red') }}>
          <ExclamationTriangleIcon className="w-8 h-8 md:w-12 md:h-12" />
        </div>
        <div className="space-y-2">
           <h2 className="text-xl md:text-2xl font-black tracking-tighter" style={{ color: v('text-primary') }}>تعذر تحميل ملف الشخص</h2>
           <p className="font-medium max-w-xs mx-auto text-sm md:text-base" style={{ color: v('text-secondary') }}>حدث خطأ أثناء جلب بيانات الملف. تحقق من الاتصال أو أعد المحاولة.</p>
        </div>
         <button onClick={() => refetch()} className="vercel-button-secondary py-3 px-6 md:py-4 md:px-10">إعادة المحاولة</button>
    </div>
  );

  if (!person) return (
    <div className="flex flex-col items-center justify-center h-[50vh] md:h-[60vh] gap-4 md:gap-6 text-center px-4">
       <div className="p-6 md:p-8 rounded-full border" style={{ backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red') }}>
          <ExclamationTriangleIcon className="w-8 h-8 md:w-12 md:h-12" />
        </div>
        <div className="space-y-2">
           <h2 className="text-xl md:text-2xl font-black tracking-tighter" style={{ color: v('text-primary') }}>الكيان غير موجود</h2>
           <p className="font-medium max-w-xs mx-auto text-sm md:text-base" style={{ color: v('text-secondary') }}>لم يتم العثور على سجل لهذا الشخص في قاعدة البيانات الاستخباراتية المركزية.</p>
        </div>
         <button onClick={() => navigate(-1)} className="vercel-button-ghost py-3 px-6 md:py-4 md:px-10">العودة للأرشيف</button>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <button 
          onClick={() => navigate(-1)}
          className="vercel-button-ghost px-6 py-3.5 rounded-xl meta-label flex items-center gap-3 uppercase tracking-widest group"
        >
          <ChevronLeftIcon className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
          العودة لقاعدة البيانات
        </button>
        
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-3 px-6 py-3 border rounded-xl" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }}>
            <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: v('emerald') }} />
           <span className="meta-label" style={{ color: v('gold') }}>Digital Twin Active</span>
         </div>
          <button 
            onClick={() => refetch()}
            className="vercel-button-secondary p-3.5 rounded-xl transition-all"
            style={{ borderColor: v('border') }}
          >
            <ArrowPathIcon className="w-5 h-5" style={{ color: v('gold') }} />
          </button>
        </div>
      </header>

      {/* Profile Identity Card */}
      <section className="vercel-card p-6 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] relative overflow-hidden shadow-2xl backdrop-blur-3xl">
        <div className="absolute inset-0 pointer-events-none" style={{ backgroundImage: `linear-gradient(to top right, ${v('gold-glow')}, transparent, transparent)` }} />
        
        <div className="relative z-10 flex flex-col xl:flex-row gap-8 items-start">
           
           {/* Avatar Area */}
           <div 
             className="w-32 h-32 md:w-48 md:h-48 shrink-0 rounded-[2rem] md:rounded-[2.5rem] border-2 flex items-center justify-center relative overflow-hidden shadow-inner mx-auto xl:mx-0"
             style={{ backgroundColor: v('bg-input'), borderColor: v('border-strong') }}
           >
             <div className="absolute inset-0 bg-gradient-to-tr from-brand-gold/5 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-500" />
             <UserIcon className="w-16 h-16 md:w-24 md:h-24 transition-transform duration-700" style={{ color: v('gold'), opacity: 0.15 }} />
             <div className="absolute bottom-3 md:bottom-4 flex items-center gap-1.5">
               <span className="text-[10px] md:text-xs font-bold uppercase tracking-widest" style={{ color: v('gold'), opacity: 0.6 }}>Verified ID</span>
               <FingerPrintIcon className="w-3.5 h-3.5 md:w-4 md:h-4" style={{ color: v('gold'), opacity: 0.6 }} />
             </div>
           </div>

           {/* Content Area */}
           <div className="flex-1 w-full space-y-8">
              
             {/* Header row: Name, Status & Risk Score */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                 
                 {/* Name */}
                 <div className="space-y-4 text-center md:text-right">
                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tight" style={{ color: v('text-primary') }}>
                      {person.full_name}
                    </h1>
                 </div>

                  {/* Risk Score */}
                  <div 
                    className="vercel-card px-6 py-5 md:px-8 md:py-6 lg:px-10 lg:py-8 shadow-inner rounded-[1.5rem] md:rounded-[2rem] text-center min-w-[160px] md:min-w-[180px] lg:min-w-[200px] flex flex-col items-center justify-center border shrink-0 mx-auto md:mx-0"
                    style={{ borderColor: v('border-strong'), backgroundColor: v('bg-input') }}
                  >
                    <div className="text-[9px] md:text-[10px] lg:text-xs font-bold mb-2 uppercase tracking-widest" style={{ color: v('gold') }}>Risk Index Score</div>
                    <div 
                      className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter leading-none"
                      style={{ color: person.risk_score > 70 ? v('red') : v('gold') }}
                    >
                      {person.risk_score || 0}%
                    </div>
                  </div>

              </div>

               {/* Information Grid */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                  <div className="p-4 md:p-5 lg:p-6 rounded-[1.25rem] md:rounded-[1.5rem] lg:rounded-[2rem] border shadow-sm flex items-center gap-3 md:gap-4 transition-colors hover:border-brand-gold/30" style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
                     <div className="p-2.5 md:p-3 lg:p-4 rounded-lg md:rounded-xl lg:rounded-2xl shrink-0 shadow-inner" style={{ backgroundColor: v('bg-input') }}><IdentificationIcon className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" style={{ color: v('gold') }} /></div>
                     <div className="min-w-0">
                        <div className="text-[9px] md:text-[10px] lg:text-xs font-bold uppercase tracking-widest mb-1 truncate" style={{ color: v('gold'), opacity: 0.6 }}>National Identifier</div>
                        <div className="text-base md:text-lg lg:text-2xl font-mono font-black truncate" style={{ color: v('text-primary') }}>{person.national_id}</div>
                     </div>
                  </div>
                  
                  <div className="p-4 md:p-5 lg:p-6 rounded-[1.25rem] md:rounded-[1.5rem] lg:rounded-[2rem] border shadow-sm flex items-center gap-3 md:gap-4 transition-colors hover:border-brand-gold/30" style={{ backgroundColor: v('bg-page'), borderColor: v('border') }}>
                     <div className="p-2.5 md:p-3 lg:p-4 rounded-lg md:rounded-xl lg:rounded-2xl shrink-0 shadow-inner" style={{ backgroundColor: v('bg-input') }}><MapPinIcon className="w-5 h-5 md:w-6 md:h-6 lg:w-7 lg:h-7" style={{ color: v('gold') }} /></div>
                     <div className="min-w-0">
                        <div className="text-[9px] md:text-[10px] lg:text-xs font-bold uppercase tracking-widest mb-1 truncate" style={{ color: v('gold'), opacity: 0.6 }}>Primary Residence</div>
                        <div className="text-sm md:text-base lg:text-xl font-bold truncate" style={{ color: v('text-primary') }}>{person.address || 'غير مدرج في السجل'}</div>
                     </div>
                  </div>
               </div>

              {/* Badges & Phone Numbers */}
              <div className="pt-2">
                 <div className="flex flex-wrap items-center gap-3">
                   {person.is_blacklisted && (
                     <div 
                       className="px-5 py-2.5 md:px-6 md:py-3 rounded-[1rem] text-[11px] md:text-sm font-black tracking-[0.1em] uppercase flex items-center gap-2 border shadow-lg"
                       style={{ backgroundColor: v('red'), color: v('text-on-gold'), borderColor: v('gold-dim') }}
                     >
                       <ShieldCheckIcon className="w-4 h-4 md:w-5 md:h-5" />
                       حظر تداول أمني فوري
                     </div>
                   )}
                   {person.reports_count > 0 && !person.is_blacklisted && (
                      <div className="px-5 py-2.5 md:px-6 md:py-3 rounded-[1rem] text-[11px] md:text-sm font-black tracking-[0.1em] uppercase flex items-center gap-2 border shadow-sm" style={{ backgroundColor: v('red-bg'), color: v('red'), borderColor: v('red') }}>
                         <ExclamationTriangleIcon className="w-4 h-4 md:w-5 md:h-5" /> مطلوب للتحقيق
                      </div>
                   )}
                   {!person.is_blacklisted && person.risk_score < 50 && (
                      <div className="px-5 py-2.5 md:px-6 md:py-3 rounded-[1rem] text-[11px] md:text-sm font-black tracking-[0.1em] uppercase flex items-center gap-2 border shadow-sm" style={{ backgroundColor: v('emerald-bg'), color: v('emerald'), borderColor: v('emerald') }}>
                         <ShieldCheckIcon className="w-4 h-4 md:w-5 md:h-5" /> سجل نظيف
                      </div>
                   )}
                   
                   {person.phones?.map((p: any, i: number) => (
                     <div 
                       key={i} 
                       className="px-5 py-2.5 md:px-6 md:py-3 rounded-[1rem] border text-xs md:text-sm font-bold flex items-center gap-3 tracking-widest"
                       style={{ backgroundColor: v('bg-input'), borderColor: v('border-strong') }}
                     >
                       <PhoneIcon className="w-4 h-4 opacity-50" style={{ color: v('gold') }} />
                       <span className="font-mono" style={{ color: v('text-secondary') }}>{p.phone_raw}</span>
                     </div>
                   ))}
                   {(!person.phones || person.phones.length === 0) && (
                     <div className="px-5 py-2.5 md:px-6 md:py-3 rounded-[1rem] border text-xs md:text-sm meta-label italic opacity-50 flex items-center gap-3" style={{ backgroundColor: v('bg-input'), borderColor: v('border'), color: v('text-muted') }}>
                        <ExclamationTriangleIcon className="w-4 h-4" /> No digital footprints
                     </div>
                   )}
                 </div>
              </div>

           </div>
        </div>
      </section>

      {/* Executive Security Actions (Moved Up for Prominence) */}
      <section 
        className="vercel-card p-4 md:p-8 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden"
        style={{ borderColor: v('red-bg') }}
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-rose-500/20 to-transparent" />
        
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-8">
          <div>
            <h3 className="font-black text-lg uppercase tracking-[0.3em] flex items-center gap-4 mb-2" style={{ color: v('red') }}>
              <ExclamationTriangleIcon className="w-8 h-8 animate-pulse" />
              القرارات والإجراءات السيادية
            </h3>
            <p className="meta-label" style={{ color: v('text-muted') }}>High-authority intervention protocols & sanctions</p>
          </div>

          <div className="flex-1 max-w-2xl w-full">
            <AnimatePresence mode="wait">
              {isBlacklisting ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="space-y-4"
                >
                  <textarea 
                    className="vercel-input w-full min-h-[120px] p-6 resize-none rounded-[2rem] text-sm leading-relaxed" 
                    style={{ borderColor: v('red-bg'), backgroundColor: v('bg-input') }}
                    placeholder="تقديم مبرر أمني وقانوني مفصل لإدراج الكيان في قائمة الحظر..."
                    value={blacklistReason}
                    onChange={(e) => setBlacklistReason(e.target.value)}
                    autoFocus
                  />
                  <div className="flex gap-4">
                    <button 
                      onClick={handleBlacklist}
                      className="flex-1 h-14 font-black rounded-2xl meta-label uppercase tracking-widest transition-all active:scale-95"
                      style={{ backgroundColor: v('red'), color: v('text-on-gold'), boxShadow: `0 10px 30px ${v('red-bg')}` }}
                    >تنفيذ قرار الحظر</button>
                    <button 
                      onClick={() => setIsBlacklisting(false)}
                      className="px-8 h-14 vercel-button-ghost meta-label font-black uppercase tracking-widest"
                      style={{ color: v('text-secondary') }}
                    >إلغاء</button>
                  </div>
                </motion.div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4 w-full">
                  {!person.is_blacklisted ? (
                    <motion.button 
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setIsBlacklisting(true)}
                      className="flex-1 h-16 font-black rounded-[2rem] transition-all shadow-xl meta-label uppercase tracking-widest flex items-center justify-center gap-4 group"
                      style={{ backgroundColor: v('red-bg'), borderColor: v('red-bg'), color: v('red'), boxShadow: `0 10px 30px ${v('red-bg')}` }}
                    >
                      <ShieldCheckIcon className="w-6 h-6 group-hover:scale-125 transition-transform" />
                      إدراج فوري في الحظر
                    </motion.button>
                  ) : (
                    <div className="flex-1 flex items-center justify-center gap-4 h-16 rounded-[2rem] border" style={{ borderColor: v('red-bg'), backgroundColor: v('red-bg') }}>
                       <ShieldCheckIcon className="w-6 h-6" style={{ color: v('red') }} />
                       <span className="font-black tracking-widest uppercase" style={{ color: v('red') }}>تحت الحظر الأمني</span>
                    </div>
                  )}
                  <button 
                    className="sm:flex-1 h-16 vercel-button-ghost border hover:border-brand-gold/30 hover:text-brand-gold transition-all meta-label font-black uppercase tracking-widest rounded-[2rem]"
                    style={{ borderColor: v('border'), color: v('text-secondary') }}
                  >
                    إصدار مذكرة استدعاء
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* 50/50 Grid for Records and Activity */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
        
        {/* Security Records (Left Side in RTL, now Right side visually) */}
        <div className="space-y-6 md:space-y-10">
            <header className="flex items-center gap-3 md:gap-4 lg:gap-6">
               <div 
                 className="w-10 h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-lg md:rounded-xl lg:rounded-2xl flex items-center justify-center border shadow-xl"
                style={{ backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red') }}
              >
                <DocumentMagnifyingGlassIcon className="w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8" />
              </div>
              <div>
                 <h2 className="text-xl md:text-2xl font-black tracking-tighter leading-none" style={{ color: v('text-primary') }}>السجل الجنائي</h2>
                 <p className="meta-label mt-1" style={{ color: v('red'), opacity: 0.6 }}>Incident correlation log</p>
              </div>
           </header>
          
          <div className="space-y-4">
            {person.reports?.map((report: any, i: number) => (
              <Link key={i} to={`/reports/${report.id}`} className="block focus:outline-none">
                <motion.div 
                  whileHover={{ scale: 1.01, x: -5 }}
                  className="vercel-card p-6 hover:border-rose-500/40 transition-all rounded-3xl group/report relative overflow-hidden shadow-md hover:shadow-xl"
                  style={{ backgroundColor: v('bg-card'), borderColor: v('red-bg') }}
                >
                  <div className="absolute top-0 right-0 w-1 h-full transition-colors" style={{ backgroundColor: v('red-bg') }} />
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                       <div className="p-2 rounded-xl border shadow-inner" style={{ backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red') }}>
                         <HashtagIcon className="w-4 h-4" />
                       </div>
                       <div>
                         <span className="block text-[10px] font-black tracking-widest" style={{ color: v('text-primary') }}>INTEL CASE</span>
                         <span className="text-xs uppercase tracking-[0.2em] font-bold" style={{ color: v('red') }}>#{report.id}</span>
                       </div>
                    </div>
                    <div className="w-2.5 h-2.5 rounded-full animate-pulse border border-black/20" style={{ backgroundColor: v('red'), boxShadow: `0 0 10px ${v('red')}` }} />
                  </div>
                  <p className="text-sm font-semibold leading-relaxed transition-colors px-1" style={{ color: v('text-secondary') }}>{report.details}</p>
                  <div className="mt-5 pt-4 border-t flex items-center justify-between px-1" style={{ borderColor: v('red-bg') }}>
                    <div className="flex items-center gap-2">
                        <CalendarDaysIcon className="w-4 h-4" style={{ color: v('text-muted') }} />
                       <span className="text-xs font-mono font-bold" style={{ color: v('text-muted') }}>{new Date(report.created_at).toLocaleDateString('ar-SY')}</span>
                    </div>
                    <div className="text-[10px] font-black uppercase tracking-widest opacity-0 group-hover/report:opacity-100 transition-all flex items-center gap-1.5" style={{ color: v('gold') }}>
                      فتح الملف <ChevronLeftIcon className="w-3 h-3 rotate-180" />
                    </div>
                  </div>
                </motion.div>
              </Link>
            ))}
            
            {(!person.reports || person.reports.length === 0) && (
              <div 
                className="vercel-card py-8 md:py-12 lg:py-24 text-center rounded-[1.5rem] md:rounded-[2rem] lg:rounded-[3rem] shadow-inner"
                style={{ backgroundColor: v('bg-card'), borderColor: v('border') }}
              >
                <div 
                  className="w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6 border-2"
                  style={{ backgroundColor: v('emerald-bg'), borderColor: v('emerald'), color: v('emerald') }}
                >
                  <ShieldCheckIcon className="w-8 h-8 md:w-10 md:h-10" />
                </div>
                <div className="space-y-2">
                  <p className="text-xl md:text-2xl font-black tracking-tight uppercase" style={{ color: v('emerald') }}>سجل أبيض نظيف</p>
                  <p className="text-sm md:text-base meta-label" style={{ color: v('text-muted') }}>No previous criminal indexing found</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Investigative Activity Timeline */}
        <div className="space-y-10">
           <header className="flex flex-col items-start gap-4">
             <div className="flex items-center gap-4 md:gap-6">
                <div 
                  className="w-12 h-12 md:w-14 md:h-14 rounded-xl md:rounded-2xl flex items-center justify-center border shadow-xl"
                  style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), color: v('gold') }}
                >
                  <ClockIcon className="w-7 h-7 md:w-8 md:h-8" />
                </div>
                <div>
                   <h2 className="text-xl md:text-2xl font-black tracking-tighter leading-none" style={{ color: v('text-primary') }}>النشاط الميداني المركزي</h2>
                   <p className="meta-label mt-1" style={{ color: v('text-secondary') }}>Intellectual activity tracking index</p>
                </div>
             </div>
           </header>
          
          <div className="space-y-6 relative pr-6">
            <div className="absolute right-[23px] top-4 bottom-4 w-[2px] bg-gradient-to-b from-brand-gold/40 via-brand-gold/10 to-transparent" />
            
            {person.visits?.map((visit: any, i: number) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="relative pr-10 group/visit"
              >
                <div 
                  className="absolute right-0 top-8 w-3.5 h-3.5 rounded-full bg-black border-2 z-10 transition-transform duration-500 group-hover/visit:scale-125" 
                  style={{ borderColor: v('gold'), boxShadow: `0 0 15px ${v('gold-dim')}` }}
                />
                <div className="vercel-card p-6 rounded-3xl relative overflow-hidden group/card shadow-md hover:shadow-xl transition-all">
                   <div className="absolute top-0 left-0 w-1 h-full transition-colors" style={{ backgroundColor: v('emerald-glow') }} />
                  
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg" style={{ backgroundColor: v('bg-input'), color: v('gold'), opacity: 0.8 }}><CalendarDaysIcon className="w-4 h-4" /></div>
                      <span className="text-xs font-mono font-black tracking-widest" style={{ color: v('text-secondary') }}>{new Date(visit.created_at).toLocaleString('ar-SY')}</span>
                    </div>
                     <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border" style={{ backgroundColor: v('emerald-bg'), color: v('emerald'), borderColor: v('emerald-bg') }}>
                      Verified Scan
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-xl border flex items-center justify-center shrink-0"
                      style={{ backgroundColor: v('bg-input'), borderColor: v('border'), color: v('gold') }}
                    >
                      <LinkIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-black uppercase tracking-widest mb-1" style={{ color: v('gold'), opacity: 0.5 }}>Entity Identification</div>
                      <div className="text-lg font-black tracking-tight group-hover:text-brand-gold transition-colors" style={{ color: v('text-primary') }}>{visit.shop?.name}</div>
                      <div className="flex items-center gap-1.5 mt-0.5 text-xs font-bold" style={{ color: v('text-secondary') }}>
                         <MapPinIcon className="w-3.5 h-3.5" style={{ color: v('gold'), opacity: 0.6 }} />
                         {visit.shop?.address || 'Location Hidden'}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
            
             {(!person.visits || person.visits.length === 0) && (
               <div 
                 className="vercel-card py-8 md:py-12 lg:py-20 text-center rounded-[1.5rem] md:rounded-[2rem] lg:rounded-[3rem] shadow-inner"
                 style={{ borderColor: v('border'), borderStyle: 'dashed' }}
               >
                 <ClockIcon className="w-8 h-8 md:w-12 md:h-12 mx-auto mb-3 md:mb-4" style={{ color: v('gold'), opacity: 0.2 }} />
                 <div className="space-y-1">
                    <p className="text-base md:text-lg font-black tracking-tight" style={{ color: v('gold'), opacity: 0.4 }}>لا يوجد نشاط ميداني مسجل</p>
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: v('gold'), opacity: 0.3 }}>No commercial patterns detected in current cycle</p>
                 </div>
               </div>
             )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PersonDetails;
