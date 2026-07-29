/**
 * تحليلات وإحصائيات متقدمة للتقارير
 */

interface Report {
  id: string | number;
  status?: string;
  risk_level?: string;
  created_at: string;
  gold_items?: any[];
  suspicion_reasons?: string[];
  details?: string;
}

export interface ReportAnalytics {
  totalValue: number;
  itemCount: number;
  riskScore: number;
  suspicionFlags: string[];
  timeline: string;
  statusHistory: { status: string; timestamp: string }[];
}

/**
 * حساب درجة التهديد على أساس معايير متعددة
 */
export const calculateRiskScore = (report: Report): number => {
  let score = 0;

  // 1. مستوى التهديد المعلن
  const riskLevels: Record<string, number> = {
    low: 20,
    medium: 50,
    high: 80
  };
  score += riskLevels[report.risk_level || 'medium'] || 50;

  // 2. عدد الأسباب المشبوهة
  const suspicionCount = report.suspicion_reasons?.length || 0;
  score += Math.min(suspicionCount * 5, 30);

  // 3. وجود مصاغ ذهبية
  if (report.gold_items && report.gold_items.length > 0) {
    score += report.gold_items.length * 3;
  }

  // 4. تفاصيل البلاغ
  if (report.details && report.details.length > 100) {
    score += 10;
  }

  return Math.min(score, 100);
};

/**
 * حساب إجمالي قيمة المصاغ الذهبية
 */
export const calculateTotalGoldValue = (goldItems: any[]): number => {
  if (!goldItems || goldItems.length === 0) return 0;

  return goldItems.reduce((total, item) => {
    const weight = Number(item.weight) || 0;
    const karat = Number(item.karat) || 24;
    
    // حساب تقريبي: السعر = الوزن × (العيار/24)
    const basePrice = 65; // سعر الغرام الذهب 24 قيراط تقريبي بالدولار
    const itemValue = weight * (karat / 24) * basePrice;
    
    return total + itemValue;
  }, 0);
};

/**
 * تحديد أكثر أسباب الاشتباه شيوعاً
 */
export const analyzeSuspicionPatterns = (reports: Report[]): Record<string, number> => {
  const patterns: Record<string, number> = {};

  reports.forEach(report => {
    report.suspicion_reasons?.forEach(reason => {
      patterns[reason] = (patterns[reason] || 0) + 1;
    });
  });

  return Object.entries(patterns)
    .sort(([, a], [, b]) => b - a)
    .reduce((acc, [key, value]) => {
      acc[key] = value;
      return acc;
    }, {} as Record<string, number>);
};

/**
 * تصنيف التقارير حسب الأولوية
 */
export const prioritizeReports = (reports: Report[]): Record<string, Report[]> => {
  const categorized: Record<string, Report[]> = {
    critical: [],
    high: [],
    medium: [],
    low: []
  };

  reports.forEach(report => {
    const score = calculateRiskScore(report);

    if (score >= 80) {
      categorized.critical.push(report);
    } else if (score >= 60) {
      categorized.high.push(report);
    } else if (score >= 40) {
      categorized.medium.push(report);
    } else {
      categorized.low.push(report);
    }
  });

  return categorized;
};

/**
 * توليد ملخص تنفيذي للبلاغ
 */
export const generateExecutiveSummary = (report: Report): string => {
  const riskLabels: Record<string, string> = {
    low: 'منخفض',
    medium: 'متوسط',
    high: 'عالي'
  };

  const statusLabels: Record<string, string> = {
    pending: 'قيد المراجعة',
    confirmed: 'مؤكد',
    rejected: 'مرفوض'
  };

  const riskText = riskLabels[report.risk_level || 'medium'] || report.risk_level;
  const statusText = statusLabels[report.status || 'pending'] || report.status;
  const goldCount = report.gold_items?.length || 0;
  const reasons = report.suspicion_reasons?.join(', ') || 'غير محددة';

  return `
بلاغ أمني برقم #${report.id}
الحالة: ${statusText}
مستوى التهديد: ${riskText}
عدد القطع الذهبية المضبوطة: ${goldCount}
أسباب الاشتباه: ${reasons}

التفاصيل:
${report.details || 'لا توجد تفاصيل إضافية'}
  `.trim();
};

/**
 * مقارنة تقارير متعددة
 */
export const compareReports = (reports: Report[]): any => {
  const comparison = {
    totalReports: reports.length,
    averageRiskScore: 0,
    confirmedReports: 0,
    totalGoldItems: 0,
    totalGoldValue: 0,
    mostCommonSuspicion: '',
    timeRange: ''
  };

  let totalRisk = 0;

  reports.forEach(report => {
    totalRisk += calculateRiskScore(report);
    if (report.status === 'confirmed') comparison.confirmedReports++;
    if (report.gold_items) {
      comparison.totalGoldItems += report.gold_items.length;
      comparison.totalGoldValue += calculateTotalGoldValue(report.gold_items);
    }
  });

  comparison.averageRiskScore = Math.round(totalRisk / reports.length);

  // تحديد أكثر سبب للاشتباه
  const patterns = analyzeSuspicionPatterns(reports);
  const topPattern = Object.entries(patterns)[0];
  comparison.mostCommonSuspicion = topPattern ? topPattern[0] : 'غير معروف';

  // نطاق الوقت
  if (reports.length > 0) {
    const dates = reports.map(r => new Date(r.created_at).getTime()).sort((a, b) => a - b);
    const startDate = new Date(dates[0]).toLocaleDateString('ar-SY');
    const endDate = new Date(dates[dates.length - 1]).toLocaleDateString('ar-SY');
    comparison.timeRange = `${startDate} - ${endDate}`;
  }

  return comparison;
};

/**
 * تحديد الأنماط المشبوهة في البلاغات
 */
export const detectSuspiciousPatterns = (reports: Report[]): string[] => {
  const patterns: string[] = [];
  const riskDistribution = {
    high: reports.filter(r => r.risk_level === 'high').length,
    medium: reports.filter(r => r.risk_level === 'medium').length,
    low: reports.filter(r => r.risk_level === 'low').length
  };

  if (riskDistribution.high / reports.length > 0.5) {
    patterns.push('نسبة عالية من التهديدات الخطيرة');
  }

  const suspicionReasons = analyzeSuspicionPatterns(reports);
  const topReason = Object.keys(suspicionReasons)[0];
  if (topReason) {
    patterns.push(`تكرار متزايد لـ: ${topReason}`);
  }

  const largeGoldReports = reports.filter(r => 
    r.gold_items && r.gold_items.length > 5
  );
  if (largeGoldReports.length > 0) {
    patterns.push(`${largeGoldReports.length} بلاغ يتضمن كميات ذهبية كبيرة`);
  }

  return patterns;
};
