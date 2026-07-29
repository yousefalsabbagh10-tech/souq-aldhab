import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePageTitle } from '../hooks/usePageTitle';

import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import { Link } from 'react-router-dom';

import Pagination from '../components/Pagination';

import {
  UserGroupIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  NoSymbolIcon,
  IdentificationIcon,
  EyeIcon,
  ArrowPathIcon,
  TrashIcon,
  PlusIcon,
  XMarkIcon,
  PhoneIcon,
  MapPinIcon,
  FingerPrintIcon,
  DocumentTextIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ArrowDownTrayIcon,
  PrinterIcon,
  ChevronLeftIcon
} from '@heroicons/react/24/outline';

const v = (name: string) => `var(--${name})`;

const Persons: React.FC = () => {
  usePageTitle('persons');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const [newPerson, setNewPerson] = useState({
    full_name: '',
    national_id: '',
    address: '',
    phone: ''
  });

  const { data: paginationData, isLoading, refetch } = useQuery({
    queryKey: ['persons', search, page],
    queryFn: async () => {
      const res = await api.get('/api/persons', {
        params: { search: search || undefined, page }
      });
      return res.data;
    }
  });

  const persons = paginationData?.data || [];

  const handleExportCSV = () => {
    if (!persons.length) return;
    const headers = [
      { key: 'full_name', label: 'الاسم الكامل' },
      { key: 'national_id', label: 'الرقم الوطني' },
      { key: 'phone', label: 'رقم الهاتف' },
      { key: 'risk_score', label: 'الموثوقية' }
    ];
    downloadCSV(persons, headers, 'persons_registry');
  };

  const handlePrint = () => {
    if (!persons.length) return;
    const headers = [
      { key: 'full_name', label: 'الاسم الكامل' },
      { key: 'national_id', label: 'الرقم الوطني' },
      { key: 'phone', label: 'رقم الهاتف' },
      { key: 'risk_score', label: 'الموثوقية' }
    ];
    generatePrintTable(persons, headers, 'سجل الرقابة المركزية للأشخاص');
  };

  const handleCreate = async () => {
    if (!newPerson.full_name || !newPerson.national_id) return alert('يرجى إدخال الاسم الكامل والرقم الوطني');
    setIsCreating(true);
    try {
      await api.post('/api/persons', newPerson);
      setShowAddModal(false);
      setNewPerson({ full_name: '', national_id: '', address: '', phone: '' });
      refetch();
    } catch (err) {
      alert('حدث خطأ أثناء إضافة الشخص.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!window.confirm('هل أنت متأكد من حذف هذا الشخص نهائياً؟')) return;
    try {
      await api.delete(`/api/persons/${id}`);
      refetch();
    } catch (err) {
      alert('حدث خطأ أثناء الحذف.');
    }
  };

  const openProfile = (e: React.MouseEvent, person: any) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedPerson(person);
  };

  const trustScore = (risk: number) => 100 - (risk ?? 0);
  const trustColor = (risk: number) => {
    const t = trustScore(risk);
    if (t > 70) return 'emerald';
    if (t > 40) return 'gold';
    return 'red';
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: v('gold') }} />
            <span className="meta-label" style={{ color: v('gold') }}>Central Identity Database</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>سجل الرقابة المركزية</h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed" style={{ color: v('text-secondary') }}>
            التدقيق الأمني الموحد لكافة المواطنين والزوار المتعاملين في سوق الذهب
          </p>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 sm:gap-4 w-full sm:w-auto">
          <button
            onClick={() => refetch()}
            className="vercel-button-secondary p-3 md:p-5 rounded-2xl group justify-center"
            title="تحديث البيانات"
          >
            <ArrowPathIcon className={`w-5 h-5 md:w-6 md:h-6 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />
          </button>
          <button 
            onClick={handleExportCSV}
            className="vercel-button-secondary p-3 md:p-5 rounded-2xl group justify-center"
            title="تصدير كملف CSV"
          >
            <ArrowDownTrayIcon className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <button 
            onClick={handlePrint}
            className="vercel-button-secondary p-3 md:p-5 rounded-2xl group justify-center"
            title="طباعة السجل"
          >
            <PrinterIcon className="w-5 h-5 md:w-6 md:h-6" />
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="vercel-button-primary flex items-center gap-3 px-5 py-3 md:px-10 md:py-5 rounded-2xl group justify-center"
            style={{ boxShadow: `0 20px 50px ${v('gold-dim')}` }}
          >
            <PlusIcon className="w-5 h-5 md:w-6 md:h-6 group-hover:scale-110 transition-transform" />
            <span className="text-[10px] md:text-xs font-black">إضافة قيد جديد</span>
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div
        className="vercel-card p-6 backdrop-blur-3xl sticky top-8 z-[50] rounded-[2.5rem] shadow-3xl"
        style={{ backgroundColor: v('bg-header'), borderColor: v('border') }}
      >
        <div className="relative group">
          <MagnifyingGlassIcon className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 transition-all" style={{ color: v('gold'), opacity: 0.3 }} />
          <input
            type="text"
            placeholder="البحث بالاسم الثلاثي، الرقم الوطني، أو بصمة السجل..."
            className="vercel-input w-full pr-12 md:pr-16 py-3 md:py-6 rounded-2xl text-sm md:text-lg font-medium shadow-inner"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Grid of Persons */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="vercel-card h-[400px] animate-pulse rounded-[2rem]" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }}></div>
          ))
        ) : (
          <AnimatePresence mode="popLayout">
            {persons?.map((person: any, idx: number) => {
              const tc = trustColor(person.risk_score);
              const ts = trustScore(person.risk_score);
              return (
                <motion.div
                  key={person.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="group"
                >
                  <div
                    className="vercel-card p-5 md:p-8 rounded-[2rem] transition-all duration-500 border flex flex-col h-full group-hover:-translate-y-2 relative overflow-hidden cursor-pointer"
                    style={{
                      backgroundColor: v('bg-card'),
                      borderColor: person.is_blacklisted ? v('red') : v('border'),
                      boxShadow: person.is_blacklisted ? `0 0 40px ${v('red-bg')}` : v('shadow-sm')
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.borderColor = person.is_blacklisted ? v('red') : v('gold');
                      (e.currentTarget as HTMLElement).style.boxShadow = person.is_blacklisted ? `0 20px 60px ${v('red-bg')}` : `0 20px 60px ${v('gold-dim')}`;
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.borderColor = person.is_blacklisted ? v('red') : v('border');
                      (e.currentTarget as HTMLElement).style.boxShadow = person.is_blacklisted ? `0 0 40px ${v('red-bg')}` : v('shadow-sm');
                    }}
                    onClick={(e) => openProfile(e, person)}
                  >
                    {/* Decorative Glow */}
                    <div
                      className="absolute top-0 right-0 w-40 h-40 rounded-full blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                      style={{ backgroundColor: person.is_blacklisted ? v('red-bg') : v('gold-glow') }}
                    />

                    {/* Background Fingerprint */}
                    <div className="absolute -top-10 -left-10 opacity-[0.02] group-hover:opacity-[0.06] transition-opacity duration-700 pointer-events-none" style={{ color: person.is_blacklisted ? v('red') : v('gold') }}>
                      <FingerPrintIcon className="w-48 h-48" />
                    </div>

                    {/* Delete Button */}
                    <div className="absolute top-6 left-6 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:scale-100 scale-75">
                      <button
                        onClick={(e) => handleDelete(e, person.id)}
                        className="p-2.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all hover:scale-110"
                        style={{ backgroundColor: v('bg-page'), borderColor: v('red-bg'), color: v('red') }}
                        title="حذف السجل"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Header - Avatar & Name */}
                    <div className="flex items-center gap-5 relative z-10">
                      <div
                        className="w-14 h-14 rounded-[1.1rem] flex items-center justify-center shrink-0 border-2 font-black text-xl transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:shadow-2xl"
                        style={
                          person.is_blacklisted
                            ? { backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red'), boxShadow: `0 8px 24px ${v('red-bg')}` }
                            : { backgroundColor: v('gold-glow'), borderColor: v('gold'), color: v('gold'), boxShadow: `0 8px 24px ${v('gold-dim')}` }
                        }
                      >
                        {person.full_name?.[0]}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg font-black leading-snug" style={{ color: v('text-primary') }}>
                          {person.full_name}
                        </h3>
                        {person.is_blacklisted && (
                          <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse" style={{ backgroundColor: v('red-bg'), color: v('red') }}>
                            <NoSymbolIcon className="w-3 h-3" /> محظور أمنياً
                          </span>
                        )}
                      </div>
                    </div>

                    {/* National ID */}
                    <div className="flex items-center gap-2 mt-4 px-4 py-2.5 rounded-xl relative z-10" style={{ backgroundColor: v('bg-sidebar') }}>
                      <IdentificationIcon className="w-4 h-4 shrink-0" style={{ color: v('gold'), opacity: 0.5 }} />
                      <span className="text-sm font-mono font-bold tracking-wider flex-1" style={{ color: v('text-secondary') }}>{person.national_id}</span>
                    </div>

                    {/* Divider */}
                    <div className="my-4 h-px w-full" style={{ backgroundColor: v('border') }} />

                    {/* Contact & Address */}
                    <div className="space-y-2.5 relative z-10">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: v('bg-sidebar'), color: v('text-muted') }}>
                          <PhoneIcon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-sm font-mono font-semibold" style={{ color: v('text-secondary') }}>{person.phone || '---'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: v('bg-sidebar'), color: v('text-muted') }}>
                          <MapPinIcon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-sm font-semibold truncate" style={{ color: v('text-secondary') }}>{person.address || 'غير محدد'}</span>
                      </div>
                    </div>

                    {/* Trust Score Badge */}
                    <div
                      className="flex items-center justify-between mt-4 px-4 py-3 rounded-2xl border relative z-10"
                      style={{
                        backgroundColor: v(`${tc}-bg`),
                        borderColor: v(`${tc}-bg`),
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheckIcon className="w-4 h-4" style={{ color: v(tc) }} />
                        <span className="text-xs font-bold uppercase tracking-widest" style={{ color: v(tc) }}>الموثوقية</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: v(`${tc}-bg`) }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${ts}%` }}
                            transition={{ duration: 1, delay: 0.3 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: v(tc) }}
                          />
                        </div>
                        <span className="text-sm font-black" style={{ color: v(tc) }}>{ts}%</span>
                      </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t" style={{ borderColor: v('border') }}>
                      <div className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl" style={{ backgroundColor: v('bg-sidebar') }}>
                        <DocumentTextIcon className="w-4 h-4" style={{ color: v('text-muted') }} />
                        <div className="text-xl font-black" style={{ color: v('text-primary') }}>{person.reports_count || 0}</div>
                        <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>البلاغات</div>
                      </div>
                      <div className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl" style={{ backgroundColor: v('bg-sidebar') }}>
                        <ClockIcon className="w-4 h-4" style={{ color: v('text-muted') }} />
                        <div className="text-sm font-black" style={{ color: v('text-primary') }}>منذ 3 أيام</div>
                        <div className="text-[10px] font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>آخر ظهور</div>
                      </div>
                    </div>

                    {/* View Profile Button */}
                    <button
                      onClick={(e) => openProfile(e, person)}
                      className="flex items-center justify-center gap-2 w-full mt-4 py-3 rounded-xl border transition-all duration-300 group-hover:border-brand-gold/30 group-hover:bg-brand-gold/5"
                      style={{ borderColor: v('border'), color: v('gold') }}
                    >
                      <EyeIcon className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">استعراض الملف</span>
                      <ChevronLeftIcon className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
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

      {/* Empty State */}
      {!isLoading && persons?.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="vercel-card py-20 md:py-40 text-center space-y-8 rounded-2xl md:rounded-[4rem]"
          style={{ borderColor: v('border'), borderStyle: 'dashed', backgroundColor: v('gold-glow') }}
        >
          <div className="w-32 h-32 rounded-[2.5rem] flex items-center justify-center mx-auto border shadow-inner opacity-20" style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), color: v('gold') }}>
            <UserGroupIcon className="w-16 h-16" />
          </div>
          <div className="space-y-4">
            <h3 className="text-xl md:text-3xl font-black tracking-tighter" style={{ color: v('text-primary') }}>قاعدة البيانات خالية</h3>
            <p className="text-xs font-bold uppercase tracking-[0.3em] max-w-sm mx-auto leading-relaxed" style={{ color: v('text-secondary') }}>
              لم نتمكن من العثور على أي سجل يطابق المدخلات في المنظومة المركزية
            </p>
          </div>
          <button
            onClick={() => setSearch('')}
            className="vercel-button-ghost py-4 px-12 rounded-2xl meta-label border transition-colors hover:bg-brand-gold/10"
            style={{ borderColor: v('border'), color: v('gold') }}
          >
            إعادة تعيين الفلاتر
          </button>
        </motion.div>
      )}

      {/* Profile Modal */}
      <AnimatePresence>
        {selectedPerson && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPerson(null)}
              className="absolute inset-0 backdrop-blur-xl"
              style={{ backgroundColor: v('bg-page'), opacity: 0.85 }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 40 }}
              className="vercel-card w-full max-w-2xl p-6 md:p-12 relative z-10 shadow-3xl rounded-2xl md:rounded-[3rem]"
              style={{ borderColor: v('border-strong'), backgroundColor: v('bg-card') }}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-6">
                  <div
                    className="w-14 h-14 md:w-20 md:h-20 rounded-2xl flex items-center justify-center border-2 font-black text-3xl shadow-2xl"
                    style={
                      selectedPerson.is_blacklisted
                        ? { backgroundColor: v('red-bg'), borderColor: v('red'), color: v('red'), boxShadow: `0 12px 32px ${v('red-bg')}` }
                        : { backgroundColor: v('gold-glow'), borderColor: v('gold'), color: v('gold'), boxShadow: `0 12px 32px ${v('gold-dim')}` }
                    }
                  >
                    {selectedPerson.full_name?.[0]}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tighter" style={{ color: v('text-primary') }}>{selectedPerson.full_name}</h2>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="px-3 py-1 rounded-lg font-mono font-bold text-sm tracking-wider" style={{ backgroundColor: v('bg-sidebar'), color: v('text-secondary') }}>{selectedPerson.national_id}</span>
                      {selectedPerson.is_blacklisted && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse" style={{ backgroundColor: v('red-bg'), color: v('red') }}>محظور أمنياً</span>
                      )}
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedPerson(null)} className="p-3 rounded-xl transition-colors" style={{ color: v('text-muted') }}>
                  <XMarkIcon className="w-7 h-7" />
                </button>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div className="flex items-center gap-4 p-4 rounded-2xl border" style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow'), color: v('gold') }}>
                    <PhoneIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>رقم الاتصال</div>
                    <div className="font-mono font-bold text-sm" style={{ color: v('text-primary') }}>{selectedPerson.phone || 'غير متوفر'}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-2xl border" style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow'), color: v('gold') }}>
                    <MapPinIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>عنوان الإقامة</div>
                    <div className="font-semibold text-sm" style={{ color: v('text-primary') }}>{selectedPerson.address || 'غير محدد'}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-2xl border" style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow'), color: v('gold') }}>
                    <DocumentTextIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>عدد البلاغات</div>
                    <div className="font-black text-lg" style={{ color: v('text-primary') }}>{selectedPerson.reports_count || 0}</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 p-4 rounded-2xl border" style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border') }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: v('gold-glow'), color: v('gold') }}>
                    <IdentificationIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-widest mb-1" style={{ color: v('text-muted') }}>الرقم الوطني</div>
                    <div className="font-mono font-bold text-sm tracking-wider" style={{ color: v('text-primary') }}>{selectedPerson.national_id}</div>
                  </div>
                </div>
              </div>

              {/* Trust Score Section */}
              <div className="p-6 rounded-2xl border mb-8" style={{ borderColor: v('border'), backgroundColor: v('bg-sidebar') }}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <ShieldCheckIcon className="w-5 h-5" style={{ color: v(trustColor(selectedPerson.risk_score)) }} />
                    <span className="text-sm font-bold uppercase tracking-widest" style={{ color: v(trustColor(selectedPerson.risk_score)) }}>مستوى الموثوقية الأمنية</span>
                  </div>
                  <span className="text-2xl font-black" style={{ color: v(trustColor(selectedPerson.risk_score)) }}>{trustScore(selectedPerson.risk_score)}%</span>
                </div>
                <div className="h-2.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: v('bg-page') }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${trustScore(selectedPerson.risk_score)}%` }}
                    transition={{ duration: 1.2, delay: 0.2 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: v(trustColor(selectedPerson.risk_score)) }}
                  />
                </div>
                <div className="flex justify-between mt-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: v('red') }}>خطر</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: v('gold') }}>متوسط</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: v('emerald') }}>موثوق</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <Link
                  to={`/persons/${selectedPerson.id}`}
                  className="vercel-button-primary flex-1 h-14 rounded-2xl flex items-center justify-center gap-3"
                  >
                  <EyeIcon className="w-5 h-5" />
                  <span className="meta-label">عرض الصفحة الكاملة</span>
                </Link>
                <button
                  onClick={() => setSelectedPerson(null)}
                  className="vercel-button-ghost py-4 px-10 rounded-2xl meta-label"
                >إغلاق</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Person Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 backdrop-blur-xl"
              style={{ backgroundColor: v('bg-page'), opacity: 0.9 }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 40 }}
              className="vercel-card w-full max-w-2xl p-6 md:p-12 relative z-10 shadow-3xl rounded-2xl md:rounded-[3rem]"
              style={{ borderColor: v('border-strong'), backgroundColor: v('bg-card') }}
            >
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl border" style={{ backgroundColor: v('gold-glow'), color: v('gold'), borderColor: v('border') }}>
                    <UserGroupIcon className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tighter" style={{ color: v('text-primary') }}>إضافة قيد مدني</h2>
                    <p className="meta-label mt-1.5" style={{ color: v('text-secondary') }}>تسجيل ملف شخصي جديد في المنظومة</p>
                  </div>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-3 rounded-xl transition-colors" style={{ color: v('text-muted') }}>
                  <XMarkIcon className="w-7 h-7" />
                </button>
              </div>

              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>الاسم الكامل (الثلاثي)</label>
                    <input
                      className="vercel-input w-full py-5 px-6 rounded-2xl"
                      placeholder="مثال: محمد أحمد علي"
                      value={newPerson.full_name}
                      onChange={e => setNewPerson({...newPerson, full_name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>الرقم الوطني (11 خانة)</label>
                    <input
                      className="vercel-input w-full py-5 px-6 rounded-2xl font-mono text-center tracking-[0.2em]"
                      placeholder="00000000000"
                      value={newPerson.national_id}
                      onChange={e => setNewPerson({...newPerson, national_id: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>عنوان الإقامة التفصيلي</label>
                  <div className="relative">
                    <MapPinIcon className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('gold'), opacity: 0.2 }} />
                    <input
                      className="vercel-input w-full py-5 pr-14 pl-6 rounded-2xl"
                      placeholder="المحافظة - المدينة - الحي - المبنى"
                      value={newPerson.address}
                      onChange={e => setNewPerson({...newPerson, address: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>رقم الهاتف الفعال</label>
                  <div className="relative">
                    <PhoneIcon className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: v('gold'), opacity: 0.2 }} />
                    <input
                      className="vercel-input w-full py-5 pr-14 pl-6 rounded-2xl text-left font-mono"
                      placeholder="+963 9xx xxx xxx"
                      value={newPerson.phone}
                      onChange={e => setNewPerson({...newPerson, phone: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-6 mt-16">
                <button
                  onClick={handleCreate}
                  disabled={isCreating}
                   className="vercel-button-primary flex-1 h-12 md:h-16 rounded-2xl shadow-3xl group"
                >
                  {isCreating ? (
                    <ArrowPathIcon className="w-6 h-6 animate-spin" />
                  ) : (
                    <div className="flex items-center justify-center gap-4">
                      <ShieldCheckIcon className="w-6 h-6" />
                      <span className="meta-label">اعتماد القيد الجديد</span>
                    </div>
                  )}
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="vercel-button-ghost py-4 px-12 rounded-2xl meta-label"
                >إلغاء العملية</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Persons;
