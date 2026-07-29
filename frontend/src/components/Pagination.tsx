import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const v = (name: string) => `var(--${name})`;

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems?: number;
  perPage?: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  perPage = 15,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const delta = 2;

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        pages.push(i);
      } else if (pages[pages.length - 1] !== '...') {
        pages.push('...');
      }
    }
    return pages;
  };

  const from = (currentPage - 1) * perPage + 1;
  const to = Math.min(currentPage * perPage, totalItems ?? currentPage * perPage);

  return (
    <div
      className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 mt-8 border-t"
      style={{ borderColor: v('border') }}
      dir="rtl"
    >
      {/* Info */}
      {totalItems !== undefined && (
        <div className="text-xs font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>
          عرض {from} - {to} من أصل {totalItems} سجل
        </div>
      )}

      {/* Page Buttons */}
      <div className="flex items-center gap-1.5">
        {/* Prev */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="w-10 h-10 rounded-xl border flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            backgroundColor: v('bg-card'),
            borderColor: v('border'),
            color: v('text-secondary'),
          }}
        >
          <ChevronRightIcon className="w-4 h-4" />
        </motion.button>

        {/* Pages */}
        {getPageNumbers().map((page, idx) =>
          page === '...' ? (
            <span
              key={`dots-${idx}`}
              className="w-10 h-10 flex items-center justify-center text-xs font-bold"
              style={{ color: v('text-muted') }}
            >
              ⋯
            </span>
          ) : (
            <motion.button
              key={page}
              whileTap={{ scale: 0.9 }}
              onClick={() => onPageChange(page as number)}
              className="w-10 h-10 rounded-xl border flex items-center justify-center text-sm font-black transition-all relative overflow-hidden"
              style={
                currentPage === page
                  ? {
                      background: `linear-gradient(135deg, ${v('gold')}, ${v('gold-bright')})`,
                      color: v('text-on-gold'),
                      borderColor: 'transparent',
                      boxShadow: `0 4px 12px ${v('gold-dim')}`,
                    }
                  : {
                      backgroundColor: v('bg-card'),
                      borderColor: v('border'),
                      color: v('text-secondary'),
                    }
              }
            >
              {page}
            </motion.button>
          )
        )}

        {/* Next */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="w-10 h-10 rounded-xl border flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            backgroundColor: v('bg-card'),
            borderColor: v('border'),
            color: v('text-secondary'),
          }}
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
};

export default Pagination;
