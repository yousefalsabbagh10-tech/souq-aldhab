import { useEffect } from 'react';

const BASE = 'سوق الذهب — مركز التحكم';

const titles: Record<string, string> = {
  dashboard: 'لوحة التحكم',
  reports: 'الأرشيف المركزي للبلاغات',
  'reports/create': 'بلاغ جديد',
  persons: 'قاعدة الأشخاص',
  shops: 'مدير المنشآت',
  blacklist: 'القائمة السوداء',
  alerts: 'التنبيهات الأمنية',
  notifications: 'الإشعارات',
  investigations: 'التحقيقات',
  logs: 'سجلات النظام',
  'audit-logs': 'سجل التدقيق',
  settings: 'الإعدادات',
  'ocr-scans': 'مسح OCR',
  'police-stations': 'مراكز الشرطة',
  'stolen-items': 'المسروقات',
  'id-scanner': 'ماسح الهوية',
};

export const usePageTitle = (key?: string) => {
  useEffect(() => {
    const page = key ? titles[key] : null;
    document.title = page ? `${page} — ${BASE}` : BASE;
    return () => { document.title = BASE; };
  }, [key]);
};
