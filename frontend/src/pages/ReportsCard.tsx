import React from 'react';
import { DocumentMagnifyingGlassIcon, PencilSquareIcon, TrashIcon, BuildingLibraryIcon, UserCircleIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';

const v = (name: string) => `var(--${name})`;

const ReportsCard: React.FC<{ report: any; onDelete: (e: any) => void; }> = ({ report, onDelete }) => {
  return (
    <div style={{ backgroundColor: v('card-bg'), borderColor: v('border') }} className="lg:hidden p-4 rounded-2xl border shadow-sm mb-4">
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-lg flex items-center justify-center border" style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('gold'), opacity: 0.4 }}>
          <BuildingLibraryIcon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <div>
              <div className="text-base font-black" style={{ color: v('text-primary') }}>{report.report_number}</div>
              <div className="text-sm" style={{ color: v('text-secondary') }}>{report.shop?.name} · <span className="font-mono">{report.shop?.license_number}</span></div>
            </div>
            <div className="text-right">
              <div className="meta-label font-black" style={{ color: v('text-muted') }}>{new Date(report.created_at).toLocaleDateString('ar-SY')}</div>
              <div className="meta-label font-mono font-bold" style={{ color: v('text-secondary') }}>{new Date(report.created_at).toLocaleTimeString('ar-SY', { hour: '2-digit', minute: '2-digit' })}</div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center border" style={{ backgroundColor: v('bg-card'), borderColor: v('border'), color: v('gold'), opacity: 0.4 }}>
              <UserCircleIcon className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold" style={{ color: v('text-primary') }}>{report.person?.full_name}</div>
              <div className="text-xs font-mono" style={{ color: v('text-secondary') }}>{report.person?.national_id}</div>
            </div>
            <div className="flex flex-wrap gap-2 justify-end mt-4">
              <Link to={`/reports/${report.id}`} className="inline-flex items-center gap-2 rounded-2xl border px-3 py-2 meta-label font-black transition-all shadow-sm" style={{ borderColor: v('border'), backgroundColor: v('bg-card'), color: v('gold') }}>
                <DocumentMagnifyingGlassIcon className="w-4 h-4" />
                <span>عرض</span>
              </Link>
              <Link to={`/reports/${report.id}/edit`} className="inline-flex items-center gap-2 rounded-2xl border px-3 py-2 meta-label font-black transition-all shadow-sm" style={{ borderColor: v('border'), backgroundColor: v('bg-card'), color: v('gold') }}>
                <PencilSquareIcon className="w-4 h-4" />
                <span>تعديل</span>
              </Link>
              <button onClick={onDelete} className="inline-flex items-center gap-2 rounded-2xl border px-3 py-2 meta-label font-black transition-all shadow-sm" style={{ borderColor: v('red-bg'), backgroundColor: v('bg-card'), color: v('red') }}>
                <TrashIcon className="w-4 h-4" />
                <span>حذف</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default ReportsCard;