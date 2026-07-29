import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MagnifyingGlassIcon,
  XMarkIcon,
  UserGroupIcon,
  BuildingStorefrontIcon,
  ShieldCheckIcon,
  BriefcaseIcon,
  CommandLineIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/outline';
import api from '../lib/axios';

const v = (name: string) => `var(--${name})`;

interface SearchResult {
  id: number;
  type: 'person' | 'shop' | 'report' | 'investigation';
  title: string;
  subtitle: string;
  path: string;
}

const typeConfig: Record<string, { icon: React.FC<{ className?: string }>; label: string; color: string }> = {
  person: { icon: UserGroupIcon, label: 'شخص', color: 'gold' },
  shop: { icon: BuildingStorefrontIcon, label: 'محل', color: 'emerald' },
  report: { icon: ShieldCheckIcon, label: 'بلاغ', color: 'amber' },
  investigation: { icon: BriefcaseIcon, label: 'تحقيق', color: 'blue' },
};

const GlobalSearch: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Ctrl+K to open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery('');
      setResults([]);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Search debounce
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(() => doSearch(query), 400);
    return () => clearTimeout(timer);
  }, [query]);

  const doSearch = async (q: string) => {
    setIsSearching(true);
    try {
      const allResults: SearchResult[] = [];

      // Search persons
      try {
        const res = await api.get('/api/persons', { params: { search: q } });
        const persons = res.data?.data || [];
        persons.slice(0, 5).forEach((p: any) => {
          allResults.push({
            id: p.id,
            type: 'person',
            title: p.full_name,
            subtitle: p.national_id || p.address || '',
            path: `/persons/${p.id}`,
          });
        });
      } catch {}

      // Search shops
      try {
        const res = await api.get('/api/shops', { params: { search: q } });
        const shops = res.data?.data || [];
        shops.slice(0, 5).forEach((s: any) => {
          allResults.push({
            id: s.id,
            type: 'shop',
            title: s.name,
            subtitle: s.owner_name || s.license_number || '',
            path: `/shops/${s.id}`,
          });
        });
      } catch {}

      // Search reports
      try {
        const res = await api.get('/api/reports', { params: { search: q } });
        const reports = res.data?.data || [];
        reports.slice(0, 5).forEach((r: any) => {
          allResults.push({
            id: r.id,
            type: 'report',
            title: `بلاغ #${r.report_number}`,
            subtitle: r.person?.full_name || r.shop?.name || '',
            path: `/reports/${r.id}`,
          });
        });
      } catch {}

      setResults(allResults);
      setSelectedIndex(0);
    } catch {
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelect = useCallback(
    (result: SearchResult) => {
      setIsOpen(false);
      navigate(result.path);
    },
    [navigate]
  );

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      handleSelect(results[selectedIndex]);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border transition-all text-xs font-bold"
        style={{
          backgroundColor: v('bg-card'),
          borderColor: v('border'),
          color: v('text-muted'),
        }}
      >
        <MagnifyingGlassIcon className="w-4 h-4" />
        <span className="hidden md:inline">بحث شامل...</span>
        <kbd
          className="hidden md:inline px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold border"
          style={{ backgroundColor: v('bg-page'), borderColor: v('border'), color: v('text-muted') }}
        >
          Ctrl+K
        </kbd>
      </button>

      {/* Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[9990] flex items-start justify-center pt-[15vh] p-4" dir="rtl">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 backdrop-blur-sm"
              style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
              onClick={() => setIsOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="relative z-10 w-full max-w-2xl rounded-3xl border overflow-hidden shadow-2xl"
              style={{
                backgroundColor: v('bg-card'),
                borderColor: v('border'),
                boxShadow: `0 25px 60px rgba(0,0,0,0.4)`,
              }}
            >
              {/* Search Input */}
              <div className="flex items-center gap-3 px-6 border-b" style={{ borderColor: v('border') }}>
                <MagnifyingGlassIcon className="w-5 h-5 shrink-0" style={{ color: v('gold') }} />
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="ابحث في الأشخاص، المحلات، البلاغات..."
                  className="flex-1 py-5 text-base font-medium bg-transparent outline-none"
                  style={{ color: v('text-primary') }}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                {query && (
                  <button onClick={() => setQuery('')}>
                    <XMarkIcon className="w-5 h-5" style={{ color: v('text-muted') }} />
                  </button>
                )}
                <kbd
                  className="px-2 py-1 rounded-lg text-[10px] font-mono font-bold border shrink-0"
                  style={{ backgroundColor: v('bg-page'), borderColor: v('border'), color: v('text-muted') }}
                >
                  ESC
                </kbd>
              </div>

              {/* Results */}
              <div className="max-h-[400px] overflow-y-auto py-2">
                {isSearching && (
                  <div className="flex items-center justify-center py-12 gap-3">
                    <div
                      className="w-5 h-5 rounded-full border-2 animate-spin"
                      style={{ borderColor: v('gold-dim'), borderTopColor: v('gold') }}
                    />
                    <span className="text-xs font-bold uppercase tracking-widest" style={{ color: v('text-muted') }}>
                      جاري البحث...
                    </span>
                  </div>
                )}

                {!isSearching && query.length >= 2 && results.length === 0 && (
                  <div className="py-12 text-center">
                    <MagnifyingGlassIcon className="w-10 h-10 mx-auto mb-3" style={{ color: v('border-strong') }} />
                    <p className="text-sm font-bold" style={{ color: v('text-muted') }}>
                      لا توجد نتائج مطابقة
                    </p>
                  </div>
                )}

                {!isSearching && query.length < 2 && (
                  <div className="py-12 text-center">
                    <CommandLineIcon className="w-10 h-10 mx-auto mb-3" style={{ color: v('border-strong') }} />
                    <p className="text-sm font-bold" style={{ color: v('text-muted') }}>
                      اكتب للبحث في كافة الأقسام
                    </p>
                    <p className="meta-label mt-2" style={{ color: v('text-muted') }}>
                      أشخاص • محلات • بلاغات • تحقيقات
                    </p>
                  </div>
                )}

                {results.map((result, idx) => {
                  const config = typeConfig[result.type];
                  const Icon = config.icon;
                  const isSelected = idx === selectedIndex;

                  return (
                    <button
                      key={`${result.type}-${result.id}`}
                      onClick={() => handleSelect(result)}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className="w-full flex items-center gap-4 px-6 py-3 transition-all text-right"
                      style={{
                        backgroundColor: isSelected ? v('gold-glow') : 'transparent',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor: v('bg-page'),
                          borderColor: v('border'),
                          color: v(config.color),
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-black truncate" style={{ color: v('text-primary') }}>
                          {result.title}
                        </div>
                        <div className="text-xs font-medium truncate mt-0.5" style={{ color: v('text-muted') }}>
                          {result.subtitle}
                        </div>
                      </div>
                      <span
                        className="px-2 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-widest shrink-0"
                        style={{ backgroundColor: v('bg-page'), color: v(config.color) }}
                      >
                        {config.label}
                      </span>
                      {isSelected && (
                        <ArrowLeftIcon className="w-4 h-4 shrink-0" style={{ color: v('gold') }} />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Footer */}
              <div
                className="flex items-center justify-between px-6 py-3 border-t"
                style={{ borderColor: v('border'), backgroundColor: v('bg-page') }}
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded text-[9px] font-mono border" style={{ borderColor: v('border'), color: v('text-muted') }}>↑↓</kbd>
                    <span className="text-[10px] font-bold" style={{ color: v('text-muted') }}>للتنقل</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <kbd className="px-1.5 py-0.5 rounded text-[9px] font-mono border" style={{ borderColor: v('border'), color: v('text-muted') }}>Enter</kbd>
                    <span className="text-[10px] font-bold" style={{ color: v('text-muted') }}>للفتح</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold" style={{ color: v('text-muted') }}>
                  {results.length} نتيجة
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default GlobalSearch;
