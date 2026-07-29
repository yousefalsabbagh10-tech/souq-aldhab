import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePageTitle } from '../hooks/usePageTitle';

import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import { Link } from 'react-router-dom';

import Pagination from '../components/Pagination';

import {
  BuildingStorefrontIcon,
  MagnifyingGlassIcon,
  ShieldCheckIcon,
  StarIcon,
  MapPinIcon,
  ArrowPathIcon,
  CheckBadgeIcon,
  TrashIcon,
  PlusIcon,
  XMarkIcon,
  UserIcon,
  FingerPrintIcon,
  GlobeAltIcon,
  HashtagIcon,
  DocumentTextIcon,
  ExclamationTriangleIcon,
  ArrowDownTrayIcon,
  PrinterIcon
} from '@heroicons/react/24/outline';

interface Shop {
  id: number;
  name: string;
  owner_name: string;
  license_number: string;
  address?: string;
  phone?: string;
  trust_score?: number;
  reports_count?: number;
  suspicious_items_count?: number;
}

const v = (name: string) => `var(--${name})`;

const Shops: React.FC = () => {
  usePageTitle('shops');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newShop, setNewShop] = useState({
    name: '',
    owner_name: '',
    license_number: '',
    address: '',
    phone: ''
  });

  const { data: paginationData, isLoading, refetch } = useQuery({
    queryKey: ['shops', search, page],
    queryFn: async () => {
      const res = await api.get('/api/shops', {
        params: { search: search || undefined, page }
      });
      return res.data;
    }
  });

  const shops = (paginationData?.data as Shop[]) || [];

  const handleExportCSV = () => {
    if (!shops.length) return;
    const headers = [
      { key: 'name', label: 'اسم المنشأة' },
      { key: 'owner_name', label: 'المالك' },
      { key: 'license_number', label: 'رقم الرخصة' },
      { key: 'trust_score', label: 'مستوى الثقة' }
    ];
    downloadCSV(shops, headers, 'shops_registry');
  };

  const handlePrint = () => {
    if (!shops.length) return;
    const headers = [
      { key: 'name', label: 'اسم المنشأة' },
      { key: 'owner_name', label: 'المالك' },
      { key: 'license_number', label: 'رقم الرخصة' },
      { key: 'trust_score', label: 'مستوى الثقة' }
    ];
    generatePrintTable(shops, headers, 'سجل المنشآت المعتمدة');
  };

  const handleCreate = async () => {
    if (!newShop.name || !newShop.license_number) return;
    setIsCreating(true);
    try {
      await api.post('/api/shops', newShop);
      setShowAddModal(false);
      setNewShop({ name: '', owner_name: '', license_number: '', address: '', phone: '' });
      refetch();
    } catch (err) {
      console.error('Create Shop Error:', err);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    if (!window.confirm('هل أنت متأكد من حذف هذه المنشأة من السجل المركزي؟')) return;
    try {
      await api.delete(`/api/shops/${id}`);
      refetch();
    } catch (err) {
      console.error('Delete Shop Error:', err);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto space-y-12 pb-32 px-4" dir="rtl">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: v('gold') }} />
            <span className="meta-label" style={{ color: v('gold') }}>Central Entity Registry</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>سجل المنشآت المعتمدة</h1>
          <p className="text-xs font-bold uppercase tracking-[0.2em] max-w-xl leading-relaxed" style={{ color: v('text-secondary') }}>
            إدارة وتوثيق تراخيص محلات الصاغة والمجوهرات المرتبطة بالمنظومة الأمنية المركزية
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
            <span className="text-[10px] md:text-xs font-black">إضافة منشأة جديدة</span>
          </button>
        </div>
      </header>

      {/* Add Shop Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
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
              <div className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl border" style={{ backgroundColor: v('gold-glow'), color: v('gold'), borderColor: v('border') }}>
                    <BuildingStorefrontIcon className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black tracking-tighter" style={{ color: v('text-primary') }}>تسجيل منشأة جديدة</h2>
                    <p className="meta-label mt-1.5" style={{ color: v('text-secondary') }}>إضافة محل صاغة إلى نظام الربط الأمني</p>
                  </div>
                </div>
                <button onClick={() => setShowAddModal(false)} className="p-3 rounded-xl transition-colors" style={{ color: v('text-muted') }}>
                  <XMarkIcon className="w-7 h-7" />
                </button>
              </div>

              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>اسم المحل التجاري</label>
                    <input
                      className="vercel-input w-full py-5 px-6 rounded-2xl"
                      placeholder="مجوهرات البركة..."
                      value={newShop.name}
                      onChange={e => setNewShop({...newShop, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>اسم المالك</label>
                    <input
                      className="vercel-input w-full py-5 px-6 rounded-2xl"
                      placeholder="الاسم الكامل للمالك"
                      value={newShop.owner_name}
                      onChange={e => setNewShop({...newShop, owner_name: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>رقم الرخصة التجارية</label>
                    <input
                      className="vercel-input w-full py-5 px-6 rounded-2xl font-mono"
                      placeholder="LIC-0000-00"
                      value={newShop.license_number}
                      onChange={e => setNewShop({...newShop, license_number: e.target.value})}
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>رقم الهاتف</label>
                    <input
                      className="vercel-input w-full py-5 px-6 rounded-2xl"
                      placeholder="011-0000000"
                      value={newShop.phone}
                      onChange={e => setNewShop({...newShop, phone: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="meta-label mr-4" style={{ color: v('text-secondary') }}>العنوان الجغرافي التفصيلي</label>
                  <input
                    className="vercel-input w-full py-5 px-6 rounded-2xl"
                    placeholder="دمشق، سوق الصاغة، زقاق..."
                    value={newShop.address}
                    onChange={e => setNewShop({...newShop, address: e.target.value})}
                  />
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
                       <span className="meta-label">تأكيد التسجيل الرقمي</span>
                    </div>
                  )}
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="vercel-button-ghost py-4 px-12 rounded-2xl meta-label"
                >إلغاء</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Search Bar */}
      <div
        className="vercel-card p-6 backdrop-blur-3xl sticky top-8 z-[50] rounded-[2.5rem] shadow-3xl"
        style={{ backgroundColor: v('bg-header'), borderColor: v('border') }}
      >
        <div className="relative group">
          <MagnifyingGlassIcon className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 transition-all" style={{ color: v('gold'), opacity: 0.3 }} />
          <input
            type="text"
            placeholder="البحث باسم المنشأة، رقم الرخصة، أو اسم المالك في السجل السيادي..."
            className="vercel-input w-full pr-12 md:pr-16 py-3 md:py-6 rounded-2xl text-sm md:text-lg font-medium shadow-inner"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Grid of Shops */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="vercel-card h-[340px] animate-pulse rounded-[2rem]" style={{ backgroundColor: v('bg-card'), borderColor: v('border') }}></div>
          ))
        ) : (
          <AnimatePresence mode="popLayout">
            {shops?.map((shop, idx: number) => (
                <motion.div
                  key={shop.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.06, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="group"
                >
                  <Link to={`/shops/${shop.id}`} className="block h-full relative">
                    <div
                      className="vercel-card p-5 md:p-8 rounded-[2rem] transition-all duration-500 border flex flex-col h-full group-hover:-translate-y-2 relative overflow-hidden"
                      style={{ backgroundColor: v('bg-card'), borderColor: v('border'), boxShadow: v('shadow-sm') }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = v('gold');
                        (e.currentTarget as HTMLElement).style.boxShadow = `0 20px 60px ${v('gold-dim')}`;
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = v('border');
                        (e.currentTarget as HTMLElement).style.boxShadow = v('shadow-sm');
                      }}
                    >
                      {/* Decorative Glow on Hover */}
                      <div className="absolute top-0 right-0 w-40 h-40 rounded-full blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" style={{ backgroundColor: v('gold-glow') }} />

                      {/* Delete Button (Visible on Hover) */}
                      <div className="absolute top-6 left-6 z-20 opacity-0 group-hover:opacity-100 transition-all duration-300 group-hover:scale-100 scale-75">
                          <button
                            onClick={(e) => handleDelete(e, shop.id)}
                            className="p-2.5 rounded-2xl border backdrop-blur-md shadow-lg transition-all hover:scale-110"
                            style={{ backgroundColor: v('bg-page'), borderColor: v('red-bg'), color: v('red') }}
                            title="حذف المنشأة"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                      </div>

                      {/* Header */}
                      <div className="flex items-start gap-5 pl-10 relative z-10">
                        <div className="flex items-start gap-5">
                          <div
                            className="w-16 h-16 rounded-[1.25rem] flex items-center justify-center shrink-0 border-2 transition-all duration-500 group-hover:rotate-6 group-hover:scale-110 group-hover:shadow-2xl"
                            style={{ backgroundColor: v('gold-glow'), borderColor: v('gold'), color: v('gold'), boxShadow: `0 8px 24px ${v('gold-dim')}` }}
                          >
                            <BuildingStorefrontIcon className="w-8 h-8" />
                          </div>
                          <div className="space-y-2 min-w-0 flex-1">
                            <h3 className="text-lg font-black flex items-center gap-2 leading-tight truncate" style={{ color: v('text-primary') }}>
                              {shop.name}
                               {(shop.trust_score ?? 0) > 90 && <CheckBadgeIcon className="w-5 h-5 shrink-0 animate-pulse" style={{ color: v('emerald') }} />}
                            </h3>
                            <div className="flex items-center gap-2" style={{ color: v('text-secondary') }}>
                              <UserIcon className="w-4 h-4 opacity-50 shrink-0" />
                              <span className="text-sm font-semibold line-clamp-1">{shop.owner_name}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Divider */}
                      <div className="my-5 h-px w-full" style={{ backgroundColor: v('border') }} />

                      {/* Address & License */}
                      <div className="space-y-3 relative z-10">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: v('bg-sidebar'), color: v('text-muted') }}>
                               <MapPinIcon className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-semibold truncate" style={{ color: v('text-secondary') }}>{shop.address || 'دمشق، سوق الصاغة المركزي'}</span>
                         </div>
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: v('bg-sidebar'), color: v('text-muted') }}>
                               <GlobeAltIcon className="w-4 h-4" />
                            </div>
                            <span className="text-sm font-mono font-semibold tracking-wider" style={{ color: v('text-secondary') }}>{shop.license_number}</span>
                         </div>
                      </div>

                      {/* Trust Score Badge */}
                      <div
                         className="flex items-center justify-between mt-4 px-4 py-3 rounded-2xl border relative z-10"
                         style={{
                           backgroundColor: (shop.trust_score ?? 0) > 80 ? v('emerald-bg') : (shop.trust_score ?? 0) > 50 ? v('gold-glow') : v('red-bg'),
                           borderColor: (shop.trust_score ?? 0) > 80 ? v('emerald-bg') : (shop.trust_score ?? 0) > 50 ? v('border') : v('red-bg'),
                         }}
                       >
                         <div className="flex items-center gap-2">
                            <ShieldCheckIcon className="w-4 h-4" style={{ color: (shop.trust_score ?? 0) > 80 ? v('emerald') : (shop.trust_score ?? 0) > 50 ? v('gold') : v('red') }} />
                            <span className="text-xs font-bold uppercase tracking-widest" style={{ color: (shop.trust_score ?? 0) > 80 ? v('emerald') : (shop.trust_score ?? 0) > 50 ? v('gold') : v('red') }}>مستوى الثقة</span>
                         </div>
                         <div className="flex items-center gap-1.5">
                            <StarIcon className="w-4 h-4" style={{ color: (shop.trust_score ?? 0) > 80 ? v('emerald') : (shop.trust_score ?? 0) > 50 ? v('gold') : v('red') }} />
                            <span className="text-lg font-black" style={{ color: (shop.trust_score ?? 0) > 80 ? v('emerald') : (shop.trust_score ?? 0) > 50 ? v('gold') : v('red') }}>{shop.trust_score}%</span>
                         </div>
                       </div>

                      {/* Stats Grid */}
                      <div className="grid grid-cols-2 gap-4 mt-auto pt-5 border-t" style={{ borderColor: v('border') }}>
                         <div className="flex flex-col items-center gap-2 p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar') }}>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: v('text-secondary') }}>
                               <DocumentTextIcon className="w-4 h-4" /> البلاغات
                            </div>
                            <div className="text-2xl font-black" style={{ color: v('text-primary') }}>{shop.reports_count || 0}</div>
                         </div>
                         <div className="flex flex-col items-center gap-2 p-3 rounded-2xl" style={{ backgroundColor: v('red-bg') }}>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest" style={{ color: v('red') }}>
                               <ExclamationTriangleIcon className="w-4 h-4" /> التنبيهات
                            </div>
                            <div className="text-2xl font-black" style={{ color: v('red') }}>{shop.suspicious_items_count || 0}</div>
                         </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
            ))}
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

      {!isLoading && shops?.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="vercel-card py-20 md:py-40 text-center space-y-8 rounded-2xl md:rounded-[4rem]"
          style={{ borderColor: v('border'), borderStyle: 'dashed', backgroundColor: v('gold-glow') }}
        >
           <div className="w-32 h-32 rounded-[2.5rem] flex items-center justify-center mx-auto border shadow-inner opacity-20" style={{ backgroundColor: v('gold-glow'), borderColor: v('border'), color: v('gold') }}>
              <BuildingStorefrontIcon className="w-16 h-16" />
           </div>
           <div className="space-y-4">
              <h3 className="text-xl md:text-3xl font-black tracking-tighter" style={{ color: v('text-primary') }}>لا توجد منشآت مطابقة للسجل</h3>
             <p className="text-xs font-bold uppercase tracking-[0.3em] max-w-sm mx-auto leading-relaxed" style={{ color: v('text-secondary') }}>
                لم يتم العثور على أي نتائج في قاعدة البيانات المركزية. يرجى مراجعة معايير البحث أو إضافة منشأة جديدة.
             </p>
           </div>
           <button
             onClick={() => setSearch('')}
             className="vercel-button-ghost py-4 px-12 rounded-2xl meta-label border transition-colors hover:bg-brand-gold/10"
             style={{ borderColor: v('border'), color: v('gold') }}
           >
             تصفير جميع الفلاتر
           </button>
        </motion.div>
      )}
    </div>
  );
};

export default Shops;
