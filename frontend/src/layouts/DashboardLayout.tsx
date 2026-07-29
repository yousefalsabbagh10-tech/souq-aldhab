import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HomeIcon, 
  ShieldCheckIcon, 
  UserGroupIcon, 
  BuildingStorefrontIcon,
  ArrowRightOnRectangleIcon,
  MagnifyingGlassIcon,
  BellIcon,
  BriefcaseIcon,
  Bars3Icon,
  NoSymbolIcon,
  ClipboardDocumentListIcon,
  ShieldExclamationIcon,
  KeyIcon,
  CommandLineIcon,
  ViewfinderCircleIcon,
  Cog6ToothIcon,
  ChevronDoubleRightIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/axios';
import ThemeToggle from '../components/ThemeToggle';
import GlobalSearch from '../components/GlobalSearch';
const v = (n: string) => `var(--${n})`;

const DashboardLayout: React.FC = () => {
  const { logout, user } = useAuthStore();
  const { initTheme } = useThemeStore();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    initTheme();
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);

    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.ctrlKey && e.key === 'n') { e.preventDefault(); navigate('/reports/create'); }
      if (e.ctrlKey && e.shiftKey && e.key === 'B') { e.preventDefault(); navigate('/blacklist'); }
      if (e.ctrlKey && e.shiftKey && e.key === 'P') { e.preventDefault(); navigate('/persons'); }
      if (e.ctrlKey && e.shiftKey && e.key === 'S') { e.preventDefault(); navigate('/shops'); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => { window.removeEventListener('scroll', handleScroll); window.removeEventListener('keydown', handleKeyDown); };
  }, [initTheme, navigate]);

  const { data: alertCount } = useQuery({
    queryKey: ['alert-count'],
    queryFn: async () => {
      const res = await api.get('/api/dashboard/stats');
      return res.data.active_alerts ?? 0;
    },
    refetchInterval: 30000,
  });

  const { data: notificationCount } = useQuery({
    queryKey: ['notification-count'],
    queryFn: async () => {
      const res = await api.get('/api/notifications', {
        params: { is_read: false, per_page: 1 },
      });
      return res.data.total ?? 0;
    },
    refetchInterval: 30000,
  });

  const handleLogout = () => { logout(); navigate('/login'); };
  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div
      className="min-h-screen flex font-arabic transition-colors duration-400"
      style={{ backgroundColor: 'var(--bg-page)', color: 'var(--text-primary)' }}
      dir="rtl"
    >
      {/* ── Ambient Background Glow ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute top-[-10%] right-[-10%] w-[55%] h-[55%] rounded-full blur-[140px]"
          style={{ backgroundColor: 'var(--gold-glow)', opacity: 0.7 }}
        />
        <div
          className="absolute bottom-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full blur-[120px]"
          style={{ backgroundColor: 'var(--gold-glow)', opacity: 0.4 }}
        />
      </div>

      {/* ── Mobile Backdrop ── */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 backdrop-blur-sm z-[60] lg:hidden"
            style={{ backgroundColor: 'rgba(8,13,12,0.7)' }}
            onClick={closeSidebar}
          />
        )}
      </AnimatePresence>

      {/* ════════ SIDEBAR ════════════════════════════════════════════ */}
      <aside
        className={`fixed inset-y-0 right-0 z-[70] flex flex-col
          transition-[width,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
          lg:translate-x-0 border-l
          w-[280px] ${isSidebarCollapsed ? 'lg:w-[88px]' : 'lg:w-[280px]'}
          ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          borderColor: 'var(--border)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Sidebar top accent line */}
        <div
          className="absolute top-0 right-0 w-full h-0.5"
          style={{ background: `linear-gradient(to left, var(--gold), transparent)` }}
        />

        <div className={`flex flex-col h-full transition-all duration-500 ${isSidebarCollapsed ? 'lg:p-4 p-6' : 'p-6'}`}>
          {/* Logo */}
          <div
            className={`relative flex items-center mb-6 group p-3 rounded-2xl transition-all duration-300 ${
              isSidebarCollapsed ? 'lg:justify-center gap-0' : 'gap-4'
            }`}
            style={{ '--hover-bg': 'var(--gold-glow)' } as React.CSSProperties}
          >
            <div
              onClick={() => navigate('/')}
              role="button"
              tabIndex={0}
              className="w-12 h-12 rounded-2xl flex items-center justify-center border shrink-0 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
              style={{ backgroundColor: 'var(--gold-dim)', borderColor: 'var(--border-strong)', color: 'var(--gold)' }}
            >
              <ShieldCheckIcon className="w-7 h-7" />
            </div>
            <div className={`transition-all duration-300 overflow-hidden whitespace-nowrap ${isSidebarCollapsed ? 'lg:w-0 lg:opacity-0' : 'w-auto opacity-100'}`}>
              <div className="text-xl font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>سوق الذهب</div>
              <div className="meta-label" style={{ color: 'var(--text-muted)' }}>Security Intelligence</div>
            </div>
            <button
              type="button"
              onClick={() => setSidebarCollapsed((value) => !value)}
              className={`hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 w-9 h-9 rounded-xl border items-center justify-center transition-all hover:scale-105 active:scale-95 ${
                isSidebarCollapsed ? 'rotate-180' : ''
              }`}
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--gold)' }}
              aria-label={isSidebarCollapsed ? 'فتح القائمة الجانبية' : 'طي القائمة الجانبية'}
              title={isSidebarCollapsed ? 'فتح القائمة' : 'طي القائمة'}
            >
              <ChevronDoubleRightIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="space-y-1 flex-1 overflow-y-auto overflow-x-hidden pr-2 pb-2" style={{ scrollbarWidth: 'thin', scrollbarColor: 'var(--border-strong) transparent' }}>
            <SidebarLink to="/"                icon={<HomeIcon />}                    label="نظرة استراتيجية"    collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/scanner"         icon={<ViewfinderCircleIcon />}        label="البحث الميداني"      collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/reports"         icon={<CommandLineIcon />}             label="إدارة البلاغات"     collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/notifications"   icon={<BellIcon />}                   label="الإشعارات"          badge={notificationCount} collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/stolen-items"    icon={<ShieldExclamationIcon />}       label="البلاغات المسروقة"  collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/ocr-scans"       icon={<MagnifyingGlassIcon />}         label="سجل OCR"           collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/alerts"          icon={<ShieldExclamationIcon />}       label="رصد التنبيهات"      badge={alertCount} collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/investigations"  icon={<BriefcaseIcon />}               label="مركز التحقيقات"     collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/blacklist"       icon={<NoSymbolIcon />}                label="القائمة السيادية"   collapsed={isSidebarCollapsed} onClick={closeSidebar} />

            <div className="pt-5 pb-2">
              <div className="h-px mb-4" style={{ backgroundColor: 'var(--border)' }} />
              <span className={`meta-label px-3 transition-all duration-300 ${isSidebarCollapsed ? 'lg:hidden' : ''}`} style={{ color: 'var(--text-muted)' }}>
                Database & Registry
              </span>
            </div>

            <SidebarLink to="/persons" icon={<UserGroupIcon />}          label="قاعدة المشتبهين"  collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            <SidebarLink to="/shops"   icon={<BuildingStorefrontIcon />}  label="منظومة المحلات"   collapsed={isSidebarCollapsed} onClick={closeSidebar} />
            {useAuthStore.getState().hasRole('supervisor') && (
              <>
                <SidebarLink to="/police-stations" icon={<BuildingStorefrontIcon />} label="مراكز الشرطة" collapsed={isSidebarCollapsed} onClick={closeSidebar} />
                <SidebarLink to="/audit-logs" icon={<ClipboardDocumentListIcon />} label="سجل التدقيق" collapsed={isSidebarCollapsed} onClick={closeSidebar} />
                <SidebarLink to="/logs" icon={<ClipboardDocumentListIcon />} label="سجل الامتثال" collapsed={isSidebarCollapsed} onClick={closeSidebar} />
              </>
            )}
            <SidebarLink to="/settings" icon={<Cog6ToothIcon />} label="الإعدادات" collapsed={isSidebarCollapsed} onClick={closeSidebar} />
          </nav>

          {/* User Block */}
          <div className="pt-4 space-y-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <div
              className={`flex items-center p-3 rounded-2xl transition-all duration-300 group ${
                isSidebarCollapsed ? 'lg:justify-center lg:gap-0' : 'gap-3'
              }`}
              style={{ backgroundColor: 'var(--bg-card)' }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 transition-transform group-hover:rotate-6 duration-300"
                style={{ background: `linear-gradient(135deg, var(--gold), var(--gold-bright))`, color: 'var(--text-on-gold)' }}
              >
                {user?.name?.[0] || 'A'}
              </div>
              <div className={`flex-1 overflow-hidden transition-all duration-300 ${
                isSidebarCollapsed ? 'lg:w-0 lg:flex-none lg:opacity-0' : 'opacity-100'
              }`}>
                <div className="text-sm font-black truncate" style={{ color: 'var(--text-primary)' }}>{user?.name || 'Administrator'}</div>
                <div className="meta-label" style={{ color: 'var(--text-muted)' }}>Sovereign Agent</div>
              </div>
              <KeyIcon className={`w-4 h-4 shrink-0 transition-all duration-300 ${isSidebarCollapsed ? 'lg:hidden' : ''}`} style={{ color: 'var(--text-muted)' }} />
            </div>

            <button
              onClick={handleLogout}
              className={`w-full flex items-center px-4 py-2.5 rounded-xl transition-all group ${
                isSidebarCollapsed ? 'lg:justify-center' : 'justify-between'
              }`}
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.color = 'var(--red)';
                (e.currentTarget as HTMLElement).style.backgroundColor = 'var(--red-bg)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.color = 'var(--text-secondary)';
                (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent';
              }}
            >
              <span className={`meta-label transition-all duration-300 ${isSidebarCollapsed ? 'lg:hidden' : ''}`}>إنهاء الجلسة</span>
              <ArrowRightOnRectangleIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </aside>

      {/* ════════ MAIN CONTENT ═══════════════════════════════════════ */}
      <main className={`flex-1 min-h-screen flex flex-col relative z-10 overflow-x-hidden transition-[margin] duration-500 ${
        isSidebarCollapsed ? 'lg:mr-[88px]' : 'lg:mr-[280px]'
      }`}>

        {/* ── Top Header ── */}
        <header
          className={`sticky top-0 z-50 px-8 flex items-center justify-between gap-6 transition-all duration-400 ${
            isScrolled ? 'h-16 border-b' : 'h-20'
          }`}
          style={{
            backgroundColor: isScrolled ? 'var(--bg-header)' : 'transparent',
            backdropFilter: isScrolled ? 'blur(20px)' : 'none',
            borderColor: 'var(--border)',
          }}
        >
          {/* Left: Mobile Menu + Search */}
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2.5 rounded-xl border transition-all active:scale-95"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--gold)' }}
              aria-label="فتح القائمة الجانبية"
            >
              <Bars3Icon className="w-5 h-5" />
            </button>

            <div className="flex-1 max-w-lg relative hidden md:flex items-center gap-3">
              <div className="flex-1"><GlobalSearch /></div>
              <div className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-lg border text-[10px] font-black uppercase tracking-widest"
                style={{ backgroundColor: v('bg-sidebar'), borderColor: v('border'), color: v('text-muted') }}>
                <CommandLineIcon className="w-3 h-3" />
                <span>N</span>
              </div>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-3">
            {/* Live Status */}
            <div
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full border meta-label uppercase tracking-widest"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Secure Node
            </div>

            {/* Alerts Bell */}
            <button
              className="relative w-10 h-10 rounded-xl border flex items-center justify-center transition-all"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', color: 'var(--gold)' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-strong)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; }}
              onClick={() => navigate('/alerts')}
              aria-label={`التنبيهات الأمنية${alertCount ? ` (${alertCount} جديد)` : ''}`}
            >
              <BellIcon className="w-5 h-5" />
              {Number(alertCount ?? 0) > 0 && (
                <span
                  className="absolute top-2 right-2 w-2 h-2 rounded-full border-2"
                  style={{ backgroundColor: 'var(--red)', borderColor: 'var(--bg-page)' }}
                />
              )}
            </button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Avatar */}
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm border cursor-default"
              style={{
                background: `linear-gradient(135deg, var(--gold), var(--gold-bright))`,
                color: 'var(--text-on-gold)',
                borderColor: 'var(--border-strong)',
              }}
            >
              {user?.name?.[0] || 'A'}
            </div>
          </div>
        </header>

        {/* ── Page Content ── */}
        <div className="flex-1 p-6 md:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

/* ─── Sidebar Link ─────────────────────────────────────────────── */
const SidebarLink: React.FC<{
  to: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
  collapsed?: boolean;
  onClick?: () => void;
}> = ({ to, icon, label, badge, collapsed = false, onClick }) => (
  <NavLink
    to={to}
    end={to === '/'}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center px-4 py-3 rounded-xl transition-all duration-300 group
       ${collapsed ? 'lg:justify-center lg:px-3' : 'justify-between'}
       ${isActive ? 'sidebar-link-active' : ''}`
    }
    style={({ isActive }) =>
      isActive
        ? {}
        : { color: 'var(--text-secondary)' }
    }
    aria-current={({ isActive }) => isActive ? 'page' : undefined}
    title={collapsed ? label : undefined}
  >
    {({ isActive }) => (
      <>
        <div className={`flex items-center ${collapsed ? 'lg:gap-0' : 'gap-3.5'}`}>
          <span
            className="w-5 h-5 transition-all duration-300 group-hover:scale-110"
            style={{ color: isActive ? 'var(--text-on-gold)' : 'var(--text-secondary)' }}
            aria-hidden="true"
          >
            {React.cloneElement(icon as React.ReactElement<any>, { className: 'w-full h-full' })}
          </span>
          <span
            className={`text-sm font-black tracking-tight whitespace-nowrap transition-all duration-300 overflow-hidden ${
              collapsed ? 'lg:w-0 lg:opacity-0' : 'w-auto opacity-100'
            }`}
            style={{ color: isActive ? 'var(--text-on-gold)' : 'var(--text-secondary)' }}
          >
            {label}
          </span>
        </div>
        {!collapsed && badge !== undefined && Number(badge) > 0 && (
          <span
            className="px-2.5 py-0.5 rounded-lg font-mono text-[10px] font-black"
            style={{
              backgroundColor: isActive ? 'var(--bg-page)' : 'var(--gold)',
              color: isActive ? 'var(--gold)' : 'var(--text-on-gold)',
            }}
            aria-label={`${badge} تنبيهات`}
          >
            {badge}
          </span>
        )}
      </>
    )}
  </NavLink>
);

export default DashboardLayout;
