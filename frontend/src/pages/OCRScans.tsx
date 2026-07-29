import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../lib/axios';
import {
  DocumentMagnifyingGlassIcon, CheckCircleIcon, XCircleIcon,
  ShieldExclamationIcon, ArrowPathIcon, XMarkIcon, EyeIcon,
  CalendarIcon, UserIcon, DocumentTextIcon, MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import Pagination from '../components/Pagination';

import { usePageTitle } from '../hooks/usePageTitle';
const v = (name: string) => `var(--${name})`;

type OCRScan = {
  id: number;
  document_type: string | null;
  match_status: string | null;
  success: boolean | null;
  confidence: number | null;
  extracted_data: Record<string, any> | null;
  user?: { id: number; name: string } | null;
  matched_report?: { id: number; report_number?: string } | null;
  image_path?: string | null;
  created_at: string;
};

const docTypeLabels: Record<string, string> = {
  id_card: 'بطاقة هوية', passport: 'جواز سفر', invoice: 'فاتورة',
  gold_item: 'قطعة ذهب', other: 'أخرى',
};

const matchStatusLabels: Record<string, string> = {
  matched: 'مطابق', partial: 'مطابقة جزئية', no_match: 'غير مطابق', pending: 'قيد المراجعة',
};

const OCRScans: React.FC = () => {
  usePageTitle('ocr-scans');
  const [selectedScan, setSelectedScan] = useState<OCRScan | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data: paginationData, isLoading, refetch } = useQuery({
    queryKey: ['ocr-scans', search, page],
    queryFn: async () => {
      const res = await api.get('/api/ocr-scans', { params: { search: search || undefined, page } });
      return res.data;
    },
  });

  const scans = (paginationData?.data || []) as OCRScan[];

  return (
    <div className="max-w-[1400px] mx-auto space-y-10 pb-32 px-4" dir="rtl">
      {/* Detail Modal */}
      <AnimatePresence>
        {selectedScan && (
          <ScanDetailModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
        )}
      </AnimatePresence>

      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: v('gold') }} />
            <span className="meta-label" style={{ color: v('gold') }}>سجل مسح المستندات الذكي</span>
          </div>
          <h1 className="text-2xl md:text-3xl lg:text-4xl font-black tracking-tighter" style={{ color: v('text-primary') }}>نتائج OCR</h1>
          <p className="meta-label font-bold" style={{ color: v('text-secondary') }}>
            تتبع عمليات المسح الضوئي لأوراق الهوية، الفواتير، والذهب مع حالة المطابقة.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button onClick={() => refetch()} className="vercel-button-secondary p-3 md:p-5 rounded-2xl">
            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <div className="vercel-card rounded-3xl px-8 py-6">
            <div className="text-sm uppercase tracking-[0.3em] meta-label" style={{ color: v('text-secondary') }}>إجمالي المسوحات</div>
            <div className="text-4xl font-black" style={{ color: v('text-primary') }}>{paginationData?.total ?? 0}</div>
          </div>
        </div>
      </header>

      {/* Search */}
      <div className="relative w-full md:max-w-md">
        <MagnifyingGlassIcon className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: v('text-muted') }} />
        <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="بحث في عمليات المسح..."
          className="vercel-input w-full h-14 pr-14 rounded-2xl text-sm font-bold"
          style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('text-primary') }} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {isLoading ? (
          [...Array(4)].map((_, idx) => (
            <div key={idx} className="animate-pulse h-64 rounded-3xl" style={{ backgroundColor: v('bg-card'), border: `1px solid ${v('border')}` }} />
          ))
        ) : !paginationData || paginationData.total === 0 ? (
          <div className="col-span-1 xl:col-span-2 vercel-card rounded-[3rem] p-6 md:p-24 text-center" style={{ color: v('text-secondary') }}>
            <DocumentMagnifyingGlassIcon className="mx-auto mb-6 w-16 h-16" style={{ color: v('gold') }} />
            <p className="text-2xl font-black" style={{ color: v('text-primary') }}>لا توجد عمليات OCR</p>
            <p className="meta-label mt-3">سيتم عرض نتائج المسح الضوئي هنا بعد رفع الصور.</p>
          </div>
        ) : (
          scans.map((scan: OCRScan) => {
            const docLabel = docTypeLabels[scan.document_type || ''] || scan.document_type || 'مستند';
            const statusLabel = matchStatusLabels[scan.match_status || ''] || scan.match_status || 'غير محدد';
            const isMatch = scan.match_status === 'matched';

            return (
              <motion.div
                key={scan.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedScan(scan)}
                className="vercel-card rounded-3xl border p-4 md:p-6 cursor-pointer group transition-all hover:shadow-xl"
                style={{ borderColor: v('border'), boxShadow: `0 0 0 1px ${v('border')}` }}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all group-hover:scale-110 group-hover:rotate-3"
                      style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}` }}>
                      <DocumentMagnifyingGlassIcon className="w-5 h-5" style={{ color: v('gold') }} />
                    </div>
                    <div>
                      <h2 className="text-lg font-black group-hover:text-[var(--gold)] transition-colors" style={{ color: v('text-primary') }}>
                        {docLabel}
                      </h2>
                      <p className="text-xs font-black tracking-wider" style={{ color: v('text-secondary') }}>
                        {statusLabel}
                      </p>
                    </div>
                  </div>
                  <span className="px-3 py-1.5 rounded-2xl text-xs font-black shrink-0 flex items-center gap-1.5" style={{
                    backgroundColor: scan.success ? v('emerald-bg') : v('red-bg'),
                    color: scan.success ? v('emerald') : v('red'),
                    border: `1px solid ${scan.success ? v('emerald-border') : v('red-border')}`,
                  }}>
                    {scan.success ? <CheckCircleIcon className="w-4 h-4" /> : <XCircleIcon className="w-4 h-4" />}
                    {scan.confidence != null ? `${scan.confidence}%` : '—'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                  <div className="p-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                    <div className="text-[9px] font-black uppercase tracking-widest mb-0.5" style={{ color: v('text-muted') }}>المستخدم</div>
                    <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>{scan.user?.name || 'النظام'}</div>
                  </div>
                  <div className="p-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                    <div className="text-[9px] font-black uppercase tracking-widest mb-0.5" style={{ color: v('text-muted') }}>التقرير</div>
                    <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>
                      {scan.matched_report?.id ? `#${scan.matched_report.id}` : '—'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                    <div className="text-[9px] font-black uppercase tracking-widest mb-0.5" style={{ color: v('text-muted') }}>التاريخ</div>
                    <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>
                      {new Date(scan.created_at).toLocaleDateString('ar-EG')}
                    </div>
                  </div>
                </div>

                {scan.extracted_data && Object.keys(scan.extracted_data).length > 0 && (
                  <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                    <div className="text-[9px] font-black uppercase tracking-widest mb-2" style={{ color: v('gold'), opacity: 0.6 }}>البيانات المستخرجة</div>
                    <div className="space-y-1">
                      {Object.entries(scan.extracted_data).slice(0, 3).map(([key, val]) => (
                        <div key={key} className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold truncate" style={{ color: v('gold') }}>{key}</span>
                          <span className="truncate" style={{ color: v('text-secondary') }}>{String(val)}</span>
                        </div>
                      ))}
                      {Object.keys(scan.extracted_data).length > 3 && (
                        <div className="text-[10px] font-black" style={{ color: v('text-muted') }}>
                          +{Object.keys(scan.extracted_data).length - 3} حقول أخرى
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300"
                  style={{ borderColor: v('border'), color: v('gold') }}>
                  <EyeIcon className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-black px-3 py-1.5 rounded-xl" style={{ backgroundColor: v('gold-glow'), border: `1px solid ${v('gold-dim')}` }}>
                    عرض التفاصيل ←
                  </span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {paginationData && paginationData.last_page > 1 && (
        <Pagination
          currentPage={paginationData.current_page}
          totalPages={paginationData.last_page}
          totalItems={paginationData.total}
          perPage={paginationData.per_page}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};

// ── Detail Modal ──────────────────────────────────────────────────────────────
const ScanDetailModal: React.FC<{ scan: OCRScan; onClose: () => void }> = ({ scan, onClose }) => {
  const docLabel = docTypeLabels[scan.document_type || ''] || scan.document_type || 'مستند';
  const statusLabel = matchStatusLabels[scan.match_status || ''] || scan.match_status || 'غير محدد';

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3"
      style={{ backgroundColor: v('backdrop'), backdropFilter: 'blur(12px)' }}
      onClick={onClose}
    >
      <motion.div initial={{ opacity: 0, scale: 0.92, y: 24 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 24 }} transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="vercel-card w-full max-w-lg rounded-3xl border overflow-hidden shadow-2xl max-h-[80vh] flex flex-col"
        style={{ borderColor: v('border'), boxShadow: `0 0 0 1px ${v('border')}, 0 25px 50px rgba(0,0,0,0.5)` }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 pt-4 pb-3 md:px-6 md:pt-5 md:pb-4 flex items-center justify-between gap-3 border-b shrink-0"
          style={{ borderColor: v('border'), background: `linear-gradient(135deg, ${v('gold-glow')}, transparent 70%)` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: scan.success ? v('emerald-bg') : v('red-bg'),
                border: `1px solid ${scan.success ? v('emerald-border') : v('red-border')}`,
              }}>
              <DocumentMagnifyingGlassIcon className="w-5 h-5" style={{ color: scan.success ? v('emerald') : v('red') }} />
            </div>
            <div>
              <div className="text-[10px] font-black uppercase tracking-widest mb-0.5" style={{ color: scan.success ? v('emerald') : v('red') }}>
                {scan.success ? 'ناجح' : 'فشل'}
              </div>
              <h2 className="text-sm font-black leading-tight" style={{ color: v('text-primary') }}>{docLabel}</h2>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl transition-all hover:scale-110 shrink-0"
            style={{ color: v('text-muted'), backgroundColor: v('bg-sidebar') }}>
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-4 md:px-6 md:py-5 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div className="p-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
              <div className="flex items-center gap-1 mb-1">
                <DocumentTextIcon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold'), opacity: 0.7 }} />
                <div className="text-[9px] font-black uppercase tracking-widest truncate" style={{ color: v('gold'), opacity: 0.6 }}>النوع</div>
              </div>
              <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>{docLabel}</div>
            </div>
            <div className="p-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
              <div className="flex items-center gap-1 mb-1">
                <CheckCircleIcon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold'), opacity: 0.7 }} />
                <div className="text-[9px] font-black uppercase tracking-widest truncate" style={{ color: v('gold'), opacity: 0.6 }}>الثقة</div>
              </div>
              <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>{scan.confidence != null ? `${scan.confidence}%` : '—'}</div>
            </div>
            <div className="p-2.5 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
              <div className="flex items-center gap-1 mb-1">
                <ShieldExclamationIcon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold'), opacity: 0.7 }} />
                <div className="text-[9px] font-black uppercase tracking-widest truncate" style={{ color: v('gold'), opacity: 0.6 }}>الحالة</div>
              </div>
              <div className="text-xs font-black truncate" style={{ color: scan.success ? v('emerald') : v('red') }}>{scan.success ? 'ناجح' : 'فشل'}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
              <div className="flex items-center gap-1.5 mb-1">
                <UserIcon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold'), opacity: 0.7 }} />
                <div className="text-[9px] font-black uppercase tracking-widest truncate" style={{ color: v('gold'), opacity: 0.6 }}>المستخدم</div>
              </div>
              <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>{scan.user?.name || 'النظام'}</div>
            </div>
            <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
              <div className="flex items-center gap-1.5 mb-1">
                <CalendarIcon className="w-3.5 h-3.5 shrink-0" style={{ color: v('gold'), opacity: 0.7 }} />
                <div className="text-[9px] font-black uppercase tracking-widest truncate" style={{ color: v('gold'), opacity: 0.6 }}>التاريخ</div>
              </div>
              <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>{new Date(scan.created_at).toLocaleString('ar-EG')}</div>
            </div>
          </div>

          {scan.matched_report && (
            <div className="p-3 rounded-2xl" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
              <div className="text-[9px] font-black uppercase tracking-widest mb-1 truncate" style={{ color: v('gold'), opacity: 0.6 }}>التقرير المرتبط</div>
              <div className="text-xs font-black truncate" style={{ color: v('text-primary') }}>
                بلاغ #{scan.matched_report.id} {scan.matched_report.report_number ? `(${scan.matched_report.report_number})` : ''}
              </div>
            </div>
          )}

          {scan.extracted_data && Object.keys(scan.extracted_data).length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] font-black uppercase tracking-widest" style={{ color: v('text-muted') }}>البيانات المستخرجة</div>
              <div className="p-3 rounded-2xl space-y-2" style={{ backgroundColor: v('bg-sidebar'), border: `1px solid ${v('border')}` }}>
                {Object.entries(scan.extracted_data).map(([key, val]) => (
                  <div key={key} className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold truncate" style={{ color: v('gold') }}>{key}</span>
                    <span className="text-xs truncate" style={{ color: v('text-secondary') }}>{String(val)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default OCRScans;
