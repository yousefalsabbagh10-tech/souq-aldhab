type ExportFormat = 'pdf' | 'json' | 'csv';

interface ExportOptions {
  filename: string;
  format: ExportFormat;
  includeQR?: boolean;
  includeGoldItems?: boolean;
}

/**
 * تصدير بيانات البلاغ بصيغ مختلفة
 */
export const exportReport = async (
  reportId: string | number,
  reportData: any,
  options: ExportOptions
) => {
  try {
    switch (options.format) {
      case 'pdf':
        return exportToPDF(reportData, options);
      case 'json':
        return exportToJSON(reportData, options);
      case 'csv':
        return exportToCSV(reportData, options);
      default:
        throw new Error('صيغة التصدير غير مدعومة');
    }
  } catch (error) {
    console.error('خطأ في التصدير:', error);
    throw error;
  }
};

/**
 * تصدير إلى PDF عبر طباعة المتصفح المدمجة
 */
const exportToPDF = (reportData: any, options: ExportOptions) => {
  // تغيير عنوان الصفحة مؤقتاً ليصبح اسم ملف PDF
  const originalTitle = document.title;
  document.title = options.filename;
  window.print();
  // إعادة العنوان الأصلي بعد الطباعة
  setTimeout(() => {
    document.title = originalTitle;
  }, 1000);
};

/**
 * تصدير إلى JSON
 */
const exportToJSON = (reportData: any, options: ExportOptions) => {
  const filteredData = {
    ...reportData,
    goldItems: options.includeGoldItems ? reportData.gold_items : undefined,
    qrCode: options.includeQR ? `https://gold.dion.sy/report/${reportData.id}` : undefined,
  };

  const dataStr = JSON.stringify(filteredData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  downloadFile(dataBlob, `${options.filename}.json`);
};

/**
 * تصدير إلى CSV
 */
const exportToCSV = (reportData: any, options: ExportOptions) => {
  const headers = [
    'رقم البلاغ',
    'حالة البلاغ',
    'مستوى التهديد',
    'اسم المشتبه به',
    'رقم الهوية',
    'المحل',
    'التاريخ',
    'الوقت',
    'التفاصيل'
  ];

  const values = [
    reportData.report_number || reportData.id,
    getStatusLabel(reportData.status),
    getRiskLabel(reportData.risk_level),
    reportData.person?.full_name || 'غير معروف',
    reportData.person?.national_id || 'غير مسجل',
    reportData.shop?.name || 'غير محدد',
    new Date(reportData.created_at).toLocaleDateString('ar-SY'),
    new Date(reportData.created_at).toLocaleTimeString('ar-SY'),
    reportData.details || ''
  ];

  let csvContent = headers.join(',') + '\n';
  csvContent += values.map(v => `"${v}"`).join(',');

  // إضافة المصاغ الذهبية إن وجدت
  if (options.includeGoldItems && reportData.gold_items?.length) {
    csvContent += '\n\n' + 'المصاغ الذهبي المضبوط\n';
    const goldHeaders = 'النوع,الوزن,العيار,الرقم التسلسلي'.split(',');
    csvContent += goldHeaders.join(',') + '\n';
    
    reportData.gold_items.forEach((item: any) => {
      const row = [
        item.type,
        item.weight,
        item.karat,
        item.serial_number || ''
      ];
      csvContent += row.map(v => `"${v}"`).join(',') + '\n';
    });
  }

  const dataBlob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  downloadFile(dataBlob, `${options.filename}.csv`);
};

/**
 * دالة مساعدة لتنزيل الملف
 */
const downloadFile = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

/**
 * دوال مساعدة للترجمة
 */
const getStatusLabel = (status?: string): string => {
  const labels: Record<string, string> = {
    pending: 'قيد المراجعة',
    confirmed: 'مؤكد',
    rejected: 'مرفوض'
  };
  return labels[status || 'pending'] || status || 'غير معروف';
};

const getRiskLabel = (risk?: string): string => {
  const labels: Record<string, string> = {
    low: 'منخفض',
    medium: 'متوسط',
    high: 'عالي'
  };
  return labels[risk || 'medium'] || risk || 'غير معروف';
};
